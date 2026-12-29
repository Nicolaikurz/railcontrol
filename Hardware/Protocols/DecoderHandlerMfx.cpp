/*
RailControl - Model Railway Control Software

Copyright (c) 2017-2026 by Teddy / Dominik Mahrer - www.railcontrol.org

RailControl is free software; you can redistribute it and/or modify it
under the terms of the GNU General Public License as published by the
Free Software Foundation; either version 3, or (at your option) any
later version.

RailControl is distributed in the hope that it will be useful, but
WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the GNU
General Public License for more details.

You should have received a copy of the GNU General Public License
along with RailControl; see the file LICENCE. If not see
<http://www.gnu.org/licenses/>.
*/

#include "DataModel/LocoConfig.h"
#include "Hardware/Protocols/DecoderHandlerMfx.h"
#include "Manager.h"
#include "Utils/Utils.h"
#include <algorithm>
#include <atomic>
#include <chrono>
#include <condition_variable>
#include <thread>

using std::string;

namespace Hardware { namespace Protocols
{
	namespace
	{
		std::mutex mfxLiveStatusMutex;
		DecoderHandlerMfx::MfxLiveStatus mfxLiveStatus;

		std::mutex mfxOnlineMutex;
		std::map<MfxUid, bool> mfxOnlineStates;
		std::atomic<bool> mfxVerifyRequested(false);
		MfxUid mfxVerifySingleUid = 0;
		Address mfxVerifySingleSid = AddressNone;
		std::mutex g_mfxCachedConfigMutex;
		std::map<Address, DecoderDataMfx> g_mfxCachedConfigs;

		struct PendingMfxCvVerify
		{
			bool active = false;
			bool received = false;
			Address sid = AddressNone;
			CvNumber combinedCv = 0;
			CvValue actualValue = 0;
		};
		std::mutex mfxCvVerifyMutex;
		std::condition_variable mfxCvVerifyCv;
		PendingMfxCvVerify mfxCvVerifyState;

		std::mutex mfxTimingMutex;
		std::map<Address, std::chrono::steady_clock::time_point> mfxDecoderLastActivity;
		std::chrono::steady_clock::time_point mfxBusBusyUntil = std::chrono::steady_clock::time_point::min();
	}

	void DecoderHandlerMfx::NotifyMfxBusBusy(const unsigned int holdMs)
	{
		std::lock_guard<std::mutex> lock(mfxTimingMutex);
		const auto target = std::chrono::steady_clock::now() + std::chrono::milliseconds(holdMs);
		if (target > mfxBusBusyUntil)
		{
			mfxBusBusyUntil = target;
		}
	}

	void DecoderHandlerMfx::BeginMfxCvVerify(const Address sid, const CvNumber combinedCv)
	{
		std::lock_guard<std::mutex> lock(mfxCvVerifyMutex);
		mfxCvVerifyState.active = true;
		mfxCvVerifyState.received = false;
		mfxCvVerifyState.sid = sid;
		mfxCvVerifyState.combinedCv = combinedCv;
		mfxCvVerifyState.actualValue = 0;
	}

	bool DecoderHandlerMfx::WaitMfxCvVerify(const Address sid, const CvNumber combinedCv, CvValue& actualValue, const unsigned int timeoutMs)
	{
		std::unique_lock<std::mutex> lock(mfxCvVerifyMutex);
		const bool gotReply = mfxCvVerifyCv.wait_for(lock, std::chrono::milliseconds(timeoutMs), [&]() {
			return mfxCvVerifyState.received
				&& mfxCvVerifyState.sid == sid
				&& mfxCvVerifyState.combinedCv == combinedCv;
		});
		if (gotReply)
		{
			actualValue = mfxCvVerifyState.actualValue;
		}
		if (mfxCvVerifyState.sid == sid && mfxCvVerifyState.combinedCv == combinedCv)
		{
			mfxCvVerifyState.active = false;
			mfxCvVerifyState.received = false;
		}
		return gotReply;
	}

	bool DecoderHandlerMfx::GetCachedMfxConfig(const Address sid, DecoderDataMfx& out)
	{
		std::lock_guard<std::mutex> lock(g_mfxCachedConfigMutex);
		const auto it = g_mfxCachedConfigs.find(sid);
		if (it == g_mfxCachedConfigs.end())
		{
			return false;
		}
		out = it->second;
		return true;
	}

	void DecoderHandlerMfx::UpdateCachedMfxCv(const Address sid, const CvNumber cv, const CvIndex index, const CvValue value)
	{
		std::lock_guard<std::mutex> lock(g_mfxCachedConfigMutex);
		const auto it = g_mfxCachedConfigs.find(sid);
		if (it == g_mfxCachedConfigs.end())
		{
			return;
		}
		DecoderDataMfx& d = it->second;
		if (d.nameCv != 0 && d.nameCv == cv && index >= 1 && index <= 16)
		{
			const size_t pos = static_cast<size_t>(index - 1);
			if (value == 0)
			{
				if (pos < d.name.size())
				{
					d.name.resize(pos);
				}
			}
			else if (value >= 0x20 && value != 0x7F)
			{
				if (d.name.size() <= pos)
				{
					d.name.resize(pos + 1, ' ');
				}
				d.name[pos] = static_cast<char>(value);
			}
		}
		if (d.accelBrakeCv != 0 && d.accelBrakeCv == cv)
		{
			if (index == 1) d.accel = value;
			else if (index == 2) d.brake = value;
		}
		if (d.trimCv != 0 && d.trimCv == cv)
		{
			if (index == 1) d.trimFwd = value;
			else if (index == 2) d.trimRev = value;
		}
		if (d.speedCv != 0 && d.speedCv == cv)
		{
			if (index == 1) d.vmin = value;
			else if (index == 2) d.vmax = value;
		}
		if (d.volumeCv != 0 && d.volumeCv == cv)
		{
			if (index == 1) d.volume = value;
		}
		for (DecoderDataMfxFunctionMapping& m : d.functionMappings)
		{
			if (m.symbolCv != 0 && m.symbolCv == cv)
			{
				if (index == 1)
				{
					m.type = ((value & 0x80) ? DataModel::LocoFunctionTypeMoment : DataModel::LocoFunctionTypePermanent);
					m.group = value & 0x7F;
				}
				else if (index == 2)
				{
					m.symbol1 = value;
					m.icon = MfxSymbolToLocoFunctionIcon(m.symbol1, m.symbol2);
					if (m.icon == DataModel::LocoFunctionIconNone) m.type = DataModel::LocoFunctionTypeNone;
				}
				else if (index == 3)
				{
					m.symbol2 = value;
					m.icon = MfxSymbolToLocoFunctionIcon(m.symbol1, m.symbol2);
					if (m.icon == DataModel::LocoFunctionIconNone) m.type = DataModel::LocoFunctionTypeNone;
				}
			}
			else if (m.forwardCv != 0 && m.forwardCv == cv)
			{
				if (index == 1) m.fwdByte1 = value;
				else if (index == 2) m.fwdByte2 = value;
				else if (index == 3) m.fwdByte3 = value;
			}
			else if (m.reverseCv != 0 && m.reverseCv == cv)
			{
				if (index == 1) m.revByte1 = value;
				else if (index == 2) m.revByte2 = value;
				else if (index == 3) m.revByte3 = value;
			}
		}
		for (DecoderDataMfxHardwareOutput& ho : d.hardwareOutputs)
		{
			if (ho.cv != 0 && ho.cv == cv)
			{
				if (index == ho.modeIdx) ho.mode = value;
				else if (index == ho.intensityIdx) ho.intensity = value;
				else if (index == ho.periodIdx) ho.period = value;
			}
		}
		for (DecoderDataMfxMsd3Rule& r : d.msd3Mappings)
		{
			if (r.cv != 0 && r.cv == cv)
			{
				if (index == r.baseIndex) r.trigger = value;
				else if (index == r.baseIndex + 1) r.condition = value;
				else if (index == r.baseIndex + 2) r.event = value;
			}
		}
		for (DecoderDataMfxSoundSlot& ss : d.soundSlots)
		{
			if (ss.cv != 0 && ss.cv == cv && index == 3)
			{
				ss.volume = value;
			}
		}
	}

	DecoderHandlerMfx::MfxLiveStatus DecoderHandlerMfx::GetMfxLiveStatus()
	{
		std::lock_guard<std::mutex> lock(mfxLiveStatusMutex);
		return mfxLiveStatus;
	}

	void DecoderHandlerMfx::SetMfxLiveStatus(const std::string& text, const int progress, const bool active)
	{
		std::lock_guard<std::mutex> lock(mfxLiveStatusMutex);
		++mfxLiveStatus.seq;
		mfxLiveStatus.text = text;
		mfxLiveStatus.progress = progress;
		mfxLiveStatus.active = active;
	}

	void DecoderHandlerMfx::SetMfxOnline(const MfxUid uid, const bool online)
	{
		if (uid == 0) return;
		std::lock_guard<std::mutex> lock(mfxOnlineMutex);
		mfxOnlineStates[uid] = online;
	}

	int DecoderHandlerMfx::GetMfxOnlineState(const MfxUid uid)
	{
		if (uid == 0) return -1;
		std::lock_guard<std::mutex> lock(mfxOnlineMutex);
		const auto it = mfxOnlineStates.find(uid);
		if (it == mfxOnlineStates.end()) return -1;
		return it->second ? 1 : 0;
	}

	int DecoderHandlerMfx::GetMfxOnlineCount()
	{
		std::lock_guard<std::mutex> lock(mfxOnlineMutex);
		int count = 0;
		for (const auto& kv : mfxOnlineStates)
		{
			if (kv.second)
			{
				++count;
			}
		}
		return count;
	}

	void DecoderHandlerMfx::ClearMfxOnlineStates()
	{
		std::lock_guard<std::mutex> lock(mfxOnlineMutex);
		mfxOnlineStates.clear();
	}

	void DecoderHandlerMfx::RequestMfxVerifyAll()
	{
		mfxVerifyRequested.store(true);
	}

	bool DecoderHandlerMfx::ConsumeMfxVerifyRequest()
	{
		return mfxVerifyRequested.exchange(false);
	}

	void DecoderHandlerMfx::RequestMfxVerifySingle(const MfxUid uid, const Address sid)
	{
		if (uid == 0 || sid == AddressNone) return;
		std::lock_guard<std::mutex> lock(mfxOnlineMutex);
		mfxVerifySingleUid = uid;
		mfxVerifySingleSid = sid;
	}

	bool DecoderHandlerMfx::ConsumeMfxVerifySingle(MfxUid& uid, Address& sid)
	{
		std::lock_guard<std::mutex> lock(mfxOnlineMutex);
		if (mfxVerifySingleUid == 0 || mfxVerifySingleSid == AddressNone)
		{
			return false;
		}
		uid = mfxVerifySingleUid;
		sid = mfxVerifySingleSid;
		mfxVerifySingleUid = 0;
		mfxVerifySingleSid = AddressNone;
		return true;
	}

	DecoderHandlerMfx::DecoderHandlerMfx(Manager* manager, const ControlID controlID, Logger::Logger* logger)
	: manager(manager),
		logger(logger),
		controlID(controlID)
	{
	}

	bool DecoderHandlerMfx::HasActiveMfxRead()
	{
		std::lock_guard<std::mutex> lock(mfxDecodersMutex);
		if (mfxDecoders.empty())
		{
			return false;
		}
		const auto now = std::chrono::steady_clock::now();
		std::lock_guard<std::mutex> tlock(mfxTimingMutex);
		for (auto it = mfxDecoders.begin(); it != mfxDecoders.end(); )
		{
			const auto actIt = mfxDecoderLastActivity.find(it->first);
			if (actIt != mfxDecoderLastActivity.end()
				&& std::chrono::duration_cast<std::chrono::seconds>(now - actIt->second).count() >= 12)
			{
				logger->Info("mfx Decoder-Auslesen fuer Adresse {0} abgebrochen (Timeout >12s ohne Antwort)", it->first);
				mfxDecoderLastActivity.erase(actIt);
				it = mfxDecoders.erase(it);
				if (mfxDecoders.empty())
				{
					SetMfxLiveStatus("mfx-Auslesen abgebrochen (Timeout)", -1, false);
				}
			}
			else
			{
				++it;
			}
		}
		return !mfxDecoders.empty();
	}

	void DecoderHandlerMfx::CancelActiveMfxReads()
	{
		std::lock_guard<std::mutex> lock(mfxDecodersMutex);
		mfxDecoders.clear();
		std::lock_guard<std::mutex> tlock(mfxTimingMutex);
		mfxDecoderLastActivity.clear();
	}

	void DecoderHandlerMfx::ReadMfxDecoder(const Address mfxSid, const MfxUid mfxUid, const bool forceSave)
	{
		{
			std::lock_guard<std::mutex> lock(mfxDecodersMutex);
			mfxDecoders[mfxSid] = DecoderDataMfx();
			DecoderDataMfx& decoder = mfxDecoders[mfxSid];
			decoder.sid = mfxSid;
			decoder.uid = mfxUid;
			decoder.forceSave = forceSave;

			// Reject read responses until reading is started.
			decoder.readCv = 0x400;
			decoder.readIndex = 0;

			std::lock_guard<std::mutex> tlock(mfxTimingMutex);
			mfxDecoderLastActivity[mfxSid] = std::chrono::steady_clock::now();
		}

		SetMfxLiveStatus("mfx #" + std::to_string(mfxSid) + ": Starte Decoder-Auslesen...", 10, true);

		// Wait for any active Discovery/Verify bus window and send CV 0[0]=4 in the worker thread
		// so Discovery and ReadMfxDecoder never collide on the Gleisbox return channel.
		std::thread(&DecoderHandlerMfx::StartReadMfxDecoder, this, mfxSid).detach();
	}

	void DecoderHandlerMfx::StartReadMfxDecoder(const Address mfxSid)
	{
		Utils::Utils::SetThreadName("mfx Decoder Read");
		// Wait politely if a mfx Discovery or Verify packet was just sent on the bus.
		{
			int waitMs = 0;
			{
				std::lock_guard<std::mutex> tlock(mfxTimingMutex);
				const auto now = std::chrono::steady_clock::now();
				if (mfxBusBusyUntil > now)
				{
					waitMs = static_cast<int>(std::chrono::duration_cast<std::chrono::milliseconds>(mfxBusBusyUntil - now).count());
				}
			}
			if (waitMs > 0)
			{
				SetMfxLiveStatus("mfx #" + std::to_string(mfxSid) + ": Warte auf Abschluss von mfx-Discovery...", 10, true);
				Utils::Utils::SleepForMilliseconds(static_cast<unsigned int>(std::min(waitMs, 4000)));
			}
		}

		{
			std::lock_guard<std::mutex> lock(mfxDecodersMutex);
			if (mfxDecoders.find(mfxSid) == mfxDecoders.end())
			{
				return; // Cancelled before starting.
			}
			std::lock_guard<std::mutex> tlock(mfxTimingMutex);
			mfxDecoderLastActivity[mfxSid] = std::chrono::steady_clock::now();
		}

		// Request the extended configuration before reading the decoder.
		ProgramWrite(ProgramModeMfx, mfxSid, 0, MfxDecoderConfigurationLevel);
		Utils::Utils::SleepForMilliseconds(MfxDecoderConfigurationWaitMs);

		{
			std::lock_guard<std::mutex> lock(mfxDecodersMutex);
			const std::map<Address,DecoderDataMfx>::iterator found = mfxDecoders.find(mfxSid);
			if ((found == mfxDecoders.end()) || (found->second.readCv <= 0x3FF))
			{
				return; // Decoder removed or reading already started.
			}
			std::lock_guard<std::mutex> tlock(mfxTimingMutex);
			mfxDecoderLastActivity[mfxSid] = std::chrono::steady_clock::now();

			SetMfxLiveStatus("mfx #" + std::to_string(mfxSid) + ": Lese Decoder-Eigenschaften...", 20, true);
			// Request reading the decoder properties.
			ReadCVValue(found->second, 0, 0, 4);
		}

		// Timeout-Waechter: Falls der Decoder nach 12s nicht antwortet, klaren Hinweis melden
		Utils::Utils::SleepForMilliseconds(12000);
		std::lock_guard<std::mutex> lock(mfxDecodersMutex);
		const std::map<Address,DecoderDataMfx>::iterator stuck = mfxDecoders.find(mfxSid);
		if (stuck != mfxDecoders.end() && stuck->second.readCv == 0 && stuck->second.readIndex == 0 && stuck->second.name.empty())
		{
			mfxDecoders.erase(stuck);
			SetMfxLiveStatus("Keine Antwort von mfx #" + std::to_string(mfxSid) + " (Gleisspannung AN? mfx-Adresse korrekt?)", -1, false);
			logger->Info("mfx-Auslesen #{0} abgebrochen: keine Antwort vom Decoder (Timeout)", mfxSid);
		}
	}

	bool DecoderHandlerMfx::ParseMfxCVValue(const Address mfxSid,
		CvNumber cv,
		const CvValue value)
	{
		{
			std::lock_guard<std::mutex> vlock(mfxCvVerifyMutex);
			if (mfxCvVerifyState.active
				&& mfxCvVerifyState.sid == mfxSid
				&& mfxCvVerifyState.combinedCv == cv)
			{
				mfxCvVerifyState.actualValue = value;
				mfxCvVerifyState.received = true;
				mfxCvVerifyCv.notify_all();
				UpdateCachedMfxCv(mfxSid, static_cast<CvNumber>(cv & 0x3FF), static_cast<CvIndex>(cv >> 10), value);
				return true;
			}
		}

		std::lock_guard<std::mutex> lock(mfxDecodersMutex);
		const std::map<Address,DecoderDataMfx>::iterator found = mfxDecoders.find(mfxSid);
		if (found == mfxDecoders.end())
		{
			return false;
		}

		DecoderDataMfx& decoder = found->second;
		{
			std::lock_guard<std::mutex> tlock(mfxTimingMutex);
			mfxDecoderLastActivity[mfxSid] = std::chrono::steady_clock::now();
		}
		const CvIndex index = cv >> 10;
		cv &= 0x3FF;

		if ((index != decoder.readIndex) || (cv != decoder.readCv))
		{
			// While reading a decoder, ignore bytes of multibyte reads that are not needed anymore.
			return (decoder.readCv <= 0x3FF);
		}

		// Chapter 6.3.1: index 0 identifies the CA, not the block.
		if (index == 0)
		{
			decoder.caType = value;
		}

		if (decoder.caType == MfxDecoderCATypeBlockDescription)
		{
			return ParseBlockDescription(decoder, value);
		}

		if (cv == decoder.blockStart)
		{
			return false; // A block must start with its description CA.
		}

		switch (decoder.blockType)
		{
			case MfxDecoderBlockDecoderProperties:
				switch (decoder.caType)
				{
					case MfxDecoderDecoderPropertiesCATypeManufacturer:
						return ParseDecoderPropertiesManufacturer(decoder, value);

					case MfxDecoderDecoderPropertiesCATypeBlockTable:
						return ParseDecoderPropertiesBlockTable(decoder, value);

					case MfxDecoderDecoderPropertiesCATypeLocoName:
						return ParseDecoderPropertiesLocoName(decoder, value);

					default:
						ReadNextCA(decoder);
						return true;
				}

			case MfxDecoderBlockFunctionMapping:
				switch (decoder.caType)
				{
					case MfxDecoderFunctionMappingCATypeSymbol:
						return ParseFunctionMappingSymbol(decoder, value);

					case MfxDecoderFunctionMappingCATypeForward:
						return ParseFunctionMappingDirection(decoder, value, true);

					case MfxDecoderFunctionMappingCATypeReverse:
						return ParseFunctionMappingDirection(decoder, value, false);

					case MfxDecoderFunctionMappingCATypeMsd3Table:
						return ParseFunctionMappingMsd3Table(decoder, value);

					default:
						ReadNextCA(decoder);
						return true;
				}

			case MfxDecoderBlockDrivingProperties:
				switch (decoder.caType)
				{
					case MfxDecoderDrivingPropertiesCATypeAccelerationBraking:
						return ParseDrivingAccelBrake(decoder, value);

					case MfxDecoderDrivingPropertiesCATypeTrim:
						return ParseDrivingTrim(decoder, value);

					case MfxDecoderDrivingPropertiesCATypeSpeedCurve:
						return ParseDrivingSpeedCurve(decoder, value);

					default:
						ReadNextCA(decoder);
						return true;
				}

			case MfxDecoderBlockHardwareFunctions:
				switch (decoder.caType)
				{
					case MfxDecoderHardwareFunctionsCATypeOutput:
						return ParseHardwareFunctionOutput(decoder, value);

					case 0x11:
						// Logic functions in Block 0x06 v3 sit between CA 0x10 (outputs) and CA 0x12 (sounds)
						if (decoder.blockVersion >= 3)
						{
							ReadNextCA(decoder);
							return true;
						}
						if (!decoder.hardwareOutputs.empty())
						{
							ReadNextBlock(decoder);
							return true;
						}
						ReadNextCA(decoder);
						return true;

					case 0x12:
						if (decoder.blockVersion >= 3)
						{
							return ParseHardwareFunctionSoundSlot(decoder, value);
						}
						ReadNextCA(decoder);
						return true;

					default:
						// Once we've read outputs/sounds, skip remaining internal CAs (0x14+) to save time.
						if (!decoder.hardwareOutputs.empty() || !decoder.soundSlots.empty())
						{
							ReadNextBlock(decoder);
							return true;
						}
						ReadNextCA(decoder);
						return true;
				}

			case MfxDecoderBlockSoundSettings:
				switch (decoder.caType)
				{
					case MfxDecoderSoundSettingsCATypeVolume:
						return ParseSoundVolume(decoder, value);

					default:
						ReadNextCA(decoder);
						return true;
				}

			default:
				ReadNextBlock(decoder);
				return true;
		}
	}

	void DecoderHandlerMfx::ReadNextCA(DecoderDataMfx& decoder)
	{
		// Multibyte reads always read 4 indexes: wait for the last requested index before requesting the next CA.
		if ((decoder.readIndex & 0x03) != 0x03)
		{
			ReadNextIndex(decoder);
			return;
		}

		// The description is followed by GG groups of LL CAs (chapter 6.3.1).
		const CvNumber blockEnd = decoder.blockStart + 1 + (decoder.groupCount * decoder.caCount);
		const CvNumber nextCv = decoder.readCv + 1;
		if ((nextCv < blockEnd) && (nextCv <= 0x3FF))
		{
			ReadCVValue(decoder, nextCv, 0, 4);
			return;
		}

		ReadNextBlock(decoder);
	}

	void DecoderHandlerMfx::ReadNextBlock(DecoderDataMfx& decoder)
	{
		// Multibyte reads always read 4 indexes: wait for the last requested index before requesting the next block.
		if ((decoder.readIndex & 0x03) != 0x03)
		{
			ReadNextIndex(decoder);
			return;
		}

		if ((decoder.nextBlock < decoder.blocks.size()))
		{
			// Table entries omit the two zero low bits of the block address.
			const size_t total = decoder.blocks.size();
			const size_t cur = decoder.nextBlock + 1;
			const int pct = 35 + static_cast<int>((cur * 55) / (total > 0 ? total : 1));
			const string label = decoder.name.empty() ? ("mfx #" + std::to_string(decoder.sid)) : ("'" + decoder.name + "' (#" + std::to_string(decoder.sid) + ")");
			SetMfxLiveStatus(label + ": Lese Block " + std::to_string(cur) + "/" + std::to_string(total) + "...", pct, true);
			decoder.blockStart = static_cast<CvNumber>(decoder.blocks[decoder.nextBlock++]) * 4;
			decoder.blockType = 0;
			decoder.blockVersion = 0;
			decoder.groupCount = 0;
			decoder.caCount = 0;
			ReadCVValue(decoder, decoder.blockStart, 0, 4);
			return;
		}

		// Cache full parsed mfx configuration for the mfx Decoder/Mapping UI
		{
			std::lock_guard<std::mutex> lock(g_mfxCachedConfigMutex);
			g_mfxCachedConfigs[decoder.sid] = decoder;
		}

		// propagate data
		manager->DecoderDataMfx(decoder);

		SaveMfxLoco(decoder);

		// No more blocks: remove the decoder, late responses are not consumed anymore.
		// decoder must not be used after this.
		const Address sid = decoder.sid;
		mfxDecoders.erase(sid);
	}

	bool DecoderHandlerMfx::ParseBlockDescription(DecoderDataMfx& decoder,
		const CvValue value)
	{
		const CvIndex index = decoder.readIndex;

		switch (index)
		{
			case 0:
				if ((decoder.readCv != decoder.blockStart)
					|| ((decoder.readCv & 0x03) != 0))
				{
					return false;
				}
				ReadNextIndex(decoder);
				return true;

			case 1:
				decoder.blockType = value;
				logger->Info(Languages::TextReadingMfxBlockType, decoder.blockType);
				ReadNextIndex(decoder);
				return true;

			case 2:
				decoder.blockVersion = value;
				if (decoder.blockType == MfxDecoderBlockFunctionMapping)
				{
					decoder.functionMappingVersion = value;
				}
				ReadNextIndex(decoder);
				return true;

			case 3:
				// data not needed, but requested by the multibyte read
				ReadNextIndex(decoder);
				return true;

			case 4:
				decoder.groupCount = value;
				ReadNextIndex(decoder);
				return true;

			case 5:
				decoder.caCount = value;
				if ((static_cast<uint32_t>(decoder.blockStart) + 1
					+ (static_cast<uint32_t>(decoder.groupCount) * decoder.caCount)) > 0x400)
				{
					return false;
				}

				ReadNextCA(decoder);
				return true;

			case 6:
			case 7:
				// data not needed, but requested by the multibyte read
				ReadNextCA(decoder);
				return true;

			default:
				return false;
		}
	}

	bool DecoderHandlerMfx::ParseDecoderPropertiesManufacturer(DecoderDataMfx& decoder,
		const CvValue value)
	{
		const CvIndex index = decoder.readIndex;

		// Chapter 6.4.1: index 1-4 manufacturer ID, index 5-8 product ID, MSB first.
		if (index == 0)
		{
			decoder.manufacturer = 0;
			decoder.product = 0;
		}
		else if (index <= 4)
		{
			decoder.manufacturer = (decoder.manufacturer << 8) | value;
		}
		else if (index <= 8)
		{
			decoder.product = (decoder.product << 8) | value;
			if (index == 8)
			{
				ReadNextCA(decoder);
				return true;
			}
		}
		else if (index <= 11)
		{
			// data not needed, but requested by the multibyte read
			ReadNextCA(decoder);
			return true;
		}
		else
		{
			return false;
		}

		ReadNextIndex(decoder);
		return true;
	}

	bool DecoderHandlerMfx::ParseDecoderPropertiesBlockTable(DecoderDataMfx& decoder,
		const CvValue value)
	{
		const CvIndex index = decoder.readIndex;

		if (index == 0)
		{
			ReadNextIndex(decoder);
			return true;
		}

		// The table is terminated by 0.
		if (value == 0)
		{
			ReadNextCA(decoder);
			return true;
		}

		// Ignore duplicate references to avoid revisiting blocks.
		if (std::find(decoder.blocks.begin(), decoder.blocks.end(), value) == decoder.blocks.end())
		{
			decoder.blocks.push_back(value);
		}

		if (index >= 63)
		{
			return false; // Do not overflow the 6-bit index on an unterminated table.
		}

		ReadNextIndex(decoder);
		return true;
	}

	bool DecoderHandlerMfx::ParseDecoderPropertiesLocoName(DecoderDataMfx& decoder,
		const CvValue value)
	{
		const CvIndex index = decoder.readIndex;

		// Index 1-16 contain the name, index 17-19 are requested by the multibyte read but not needed.
		if (index > 19)
		{
			return false;
		}

		if (index == 0)
		{
			decoder.nameCv = decoder.readCv;
			decoder.name.clear();
		}
		else
		{
			if ((index <= 16) && (value >= 0x20) && (value != 0x7F))
			{
				decoder.name += static_cast<char>(value);
			}

			// The name is terminated by 0 or has a maximum of 16 characters.
			if ((value == 0) || (index >= 16))
			{
				while (!decoder.name.empty() && decoder.name.back() == ' ')
				{
					decoder.name.pop_back();
				}
				if (!decoder.name.empty())
				{
					SetMfxLiveStatus("mfx #" + std::to_string(decoder.sid) + ": Name '" + decoder.name + "' gelesen, lese Funktionen...", 45, true);
				}
				// Stop parsing any remaining bytes of the current 4-byte multibyte read as name characters.
				decoder.caType = 0;
				ReadNextCA(decoder);
				return true;
			}
		}

		ReadNextIndex(decoder);
		return true;
	}

	bool DecoderHandlerMfx::ParseFunctionMappingSymbol(DecoderDataMfx& decoder,
		const CvValue value)
	{
		const CvIndex index = decoder.readIndex;

		// Chapter 6.4.4, CA type 10: index 1 M GGGGGGG, index 2 S1, index 3 S2.
		switch (index)
		{
			case 0:
				decoder.functionMappings.push_back(DecoderDataMfxFunctionMapping());
				decoder.functionMappings.back().symbolCv = decoder.readCv;
				ReadNextIndex(decoder);
				return true;

			case 1:
			{
				DecoderDataMfxFunctionMapping& mapping = decoder.functionMappings.back();
				mapping.type = ((value & 0x80) ? DataModel::LocoFunctionTypeMoment : DataModel::LocoFunctionTypePermanent);
				mapping.group = value & 0x7F;
				ReadNextIndex(decoder);
				return true;
			}

			case 2:
				decoder.functionMappings.back().symbol1 = value;
				ReadNextIndex(decoder);
				return true;

			case 3:
			{
				DecoderDataMfxFunctionMapping& mapping = decoder.functionMappings.back();
				mapping.symbol2 = value;
				mapping.icon = MfxSymbolToLocoFunctionIcon(mapping.symbol1, mapping.symbol2);
				if (mapping.icon == DataModel::LocoFunctionIconNone)
				{
					mapping.type = DataModel::LocoFunctionTypeNone;
				}
				ReadNextCA(decoder);
				return true;
			}

			default:
				return false;
		}
	}

	bool DecoderHandlerMfx::ParseFunctionMappingDirection(DecoderDataMfx& decoder,
		const CvValue value,
		const bool forward)
	{
		const CvIndex index = decoder.readIndex;
		if (decoder.functionMappings.empty())
		{
			ReadNextCA(decoder);
			return true;
		}
		DecoderDataMfxFunctionMapping& mapping = decoder.functionMappings.back();
		switch (index)
		{
			case 0:
				if (forward) mapping.forwardCv = decoder.readCv;
				else mapping.reverseCv = decoder.readCv;
				ReadNextIndex(decoder);
				return true;

			case 1:
				if (forward) mapping.fwdByte1 = value;
				else mapping.revByte1 = value;
				ReadNextIndex(decoder);
				return true;

			case 2:
				if (forward) mapping.fwdByte2 = value;
				else mapping.revByte2 = value;
				ReadNextIndex(decoder);
				return true;

			case 3:
				if (forward) mapping.fwdByte3 = value;
				else mapping.revByte3 = value;
				ReadNextCA(decoder);
				return true;

			default:
				return false;
		}
	}

	bool DecoderHandlerMfx::ParseDrivingAccelBrake(DecoderDataMfx& decoder,
		const CvValue value)
	{
		const CvIndex index = decoder.readIndex;
		switch (index)
		{
			case 0:
				decoder.accelBrakeCv = decoder.readCv;
				ReadNextIndex(decoder);
				return true;

			case 1:
				decoder.accel = value;
				ReadNextIndex(decoder);
				return true;

			case 2:
				decoder.brake = value;
				ReadNextCA(decoder);
				return true;

			case 3:
				ReadNextCA(decoder);
				return true;

			default:
				return false;
		}
	}

	bool DecoderHandlerMfx::ParseDrivingTrim(DecoderDataMfx& decoder,
		const CvValue value)
	{
		const CvIndex index = decoder.readIndex;
		switch (index)
		{
			case 0:
				decoder.trimCv = decoder.readCv;
				ReadNextIndex(decoder);
				return true;

			case 1:
				decoder.trimFwd = value;
				ReadNextIndex(decoder);
				return true;

			case 2:
				decoder.trimRev = value;
				ReadNextCA(decoder);
				return true;

			case 3:
				ReadNextCA(decoder);
				return true;

			default:
				return false;
		}
	}

	bool DecoderHandlerMfx::ParseDrivingSpeedCurve(DecoderDataMfx& decoder,
		const CvValue value)
	{
		const CvIndex index = decoder.readIndex;
		switch (index)
		{
			case 0:
				decoder.speedCv = decoder.readCv;
				ReadNextIndex(decoder);
				return true;

			case 1:
				decoder.vmin = value;
				ReadNextIndex(decoder);
				return true;

			case 2:
				decoder.vmax = value;
				ReadNextCA(decoder);
				return true;

			default:
				ReadNextCA(decoder);
				return true;
		}
	}

	bool DecoderHandlerMfx::ParseSoundVolume(DecoderDataMfx& decoder,
		const CvValue value)
	{
		const CvIndex index = decoder.readIndex;
		switch (index)
		{
			case 0:
				decoder.volumeCv = decoder.readCv;
				ReadNextIndex(decoder);
				return true;

			case 1:
				decoder.volume = value;
				ReadNextCA(decoder);
				return true;

			case 2:
			case 3:
				ReadNextCA(decoder);
				return true;

			default:
				return false;
		}
	}

	bool DecoderHandlerMfx::ParseFunctionMappingMsd3Table(DecoderDataMfx& decoder,
		const CvValue value)
	{
		const CvIndex index = decoder.readIndex;
		// Index 0 = CA type (0x22), indices 1..48 = 16 mapping rows x 3 bytes (trigger, condition, event).
		// Indices 49..51 are trailing bytes of the last 4-byte multibyte read.
		if (index == 0)
		{
			ReadNextIndex(decoder);
			return true;
		}
		if (index >= 1 && index <= 48)
		{
			const uint8_t posInTriple = static_cast<uint8_t>((index - 1) % 3);
			if (posInTriple == 0)
			{
				DecoderDataMfxMsd3Rule rule;
				rule.row = static_cast<uint16_t>(decoder.msd3Mappings.size());
				rule.cv = decoder.readCv;
				rule.baseIndex = index;
				rule.trigger = value;
				decoder.msd3Mappings.push_back(rule);
			}
			else if (!decoder.msd3Mappings.empty())
			{
				if (posInTriple == 1)
				{
					decoder.msd3Mappings.back().condition = value;
				}
				else
				{
					decoder.msd3Mappings.back().event = value;
				}
			}
			if (index == 48)
			{
				ReadNextCA(decoder);
				return true;
			}
			ReadNextIndex(decoder);
			return true;
		}
		if (index <= 51)
		{
			ReadNextCA(decoder);
			return true;
		}
		return false;
	}

	bool DecoderHandlerMfx::ParseHardwareFunctionOutput(DecoderDataMfx& decoder,
		const CvValue value)
	{
		const CvIndex index = decoder.readIndex;
		if (decoder.blockVersion >= 3)
		{
			// Block 0x06 v3 (config level 4): [0]=0x10, [1]=eventId, [2]=flags, [3]=mode, [4]=intensity, [5]=period, [6]=extra
			switch (index)
			{
				case 0:
				{
					DecoderDataMfxHardwareOutput ho;
					ho.cv = decoder.readCv;
					ho.modeIdx = 3;
					ho.intensityIdx = 4;
					ho.periodIdx = 5;
					decoder.hardwareOutputs.push_back(ho);
					ReadNextIndex(decoder);
					return true;
				}
				case 1:
					decoder.hardwareOutputs.back().eventId = value;
					ReadNextIndex(decoder);
					return true;
				case 2:
					ReadNextIndex(decoder);
					return true;
				case 3:
					decoder.hardwareOutputs.back().mode = value;
					ReadNextIndex(decoder);
					return true;
				case 4:
					decoder.hardwareOutputs.back().intensity = value;
					ReadNextIndex(decoder);
					return true;
				case 5:
					decoder.hardwareOutputs.back().period = value;
					ReadNextCA(decoder);
					return true;
				case 6:
				case 7:
					ReadNextCA(decoder);
					return true;
				default:
					return false;
			}
		}

		switch (index)
		{
			case 0:
			{
				DecoderDataMfxHardwareOutput ho;
				ho.cv = decoder.readCv;
				ho.modeIdx = 1;
				ho.intensityIdx = 2;
				ho.periodIdx = 3;
				decoder.hardwareOutputs.push_back(ho);
				ReadNextIndex(decoder);
				return true;
			}

			case 1:
				decoder.hardwareOutputs.back().mode = value;
				ReadNextIndex(decoder);
				return true;

			case 2:
				decoder.hardwareOutputs.back().intensity = value;
				ReadNextIndex(decoder);
				return true;

			case 3:
				decoder.hardwareOutputs.back().period = value;
				ReadNextCA(decoder);
				return true;

			default:
				return false;
		}
	}

	bool DecoderHandlerMfx::ParseHardwareFunctionSoundSlot(DecoderDataMfx& decoder,
		const CvValue value)
	{
		const CvIndex index = decoder.readIndex;
		switch (index)
		{
			case 0:
			{
				DecoderDataMfxSoundSlot ss;
				ss.cv = decoder.readCv;
				decoder.soundSlots.push_back(ss);
				ReadNextIndex(decoder);
				return true;
			}
			case 1:
				decoder.soundSlots.back().eventId = value;
				ReadNextIndex(decoder);
				return true;
			case 2:
				decoder.soundSlots.back().slotType = value;
				ReadNextIndex(decoder);
				return true;
			case 3:
				decoder.soundSlots.back().volume = value;
				ReadNextCA(decoder);
				return true;
			default:
				return false;
		}
	}

	DataModel::LocoFunctionIcon DecoderHandlerMfx::MfxSymbolToLocoFunctionIcon(const CvValue symbol1,
		const CvValue symbol2)
	{
		// Chapter 6.4.4: the function group G is not relevant, the symbol is defined by S1 and S2.
		// The choice of icons is aligned with LocoFunctionMapCs2ToRailControl in MaerklinCANCommon.cpp.
		switch (symbol1)
		{
			case 0x00:
				return DataModel::LocoFunctionIconNone;

			case 0x03: // head light
				switch (symbol2)
				{
					case 0x40:
						return DataModel::LocoFunctionIconCabLight2;

					case 0x80:
						return DataModel::LocoFunctionIconCabLight1;

					default:
						return DataModel::LocoFunctionIconLight;
				}

			case 0x04: // interior light
				switch (symbol2)
				{
					case 0x04:
						return DataModel::LocoFunctionIconInteriorLight2;

					case 0x05:
						return DataModel::LocoFunctionIconTableLight1;

					case 0x06:
						return DataModel::LocoFunctionIconTableLight2;

					case 0x07:
						return DataModel::LocoFunctionIconTableLight3;

					default:
						return DataModel::LocoFunctionIconInteriorLight1;
				}

			case 0x05: // exterior light
				switch (symbol2)
				{
					case 0x01:
						return DataModel::LocoFunctionIconLocomotiveNumberIndicator;

					case 0x02:
						return DataModel::LocoFunctionIconTrainDestinationIndicator;

					case 0x03:
						return DataModel::LocoFunctionIconEngineLight;

					case 0x06:
						return DataModel::LocoFunctionIconBlinkingLight;

					case 0x07:
						return DataModel::LocoFunctionIconStairsLight;

					case 0x09:
						return DataModel::LocoFunctionIconFireBox;

					default:
						return DataModel::LocoFunctionIconLight;
				}

			case 0x07: // sound
				switch (symbol2)
				{
					case 0x01:
						return DataModel::LocoFunctionIconBreak1;

					case 0x02:
						return DataModel::LocoFunctionIconPanto;

					case 0x05:
						return DataModel::LocoFunctionIconCoupler;

					case 0x06:
						return DataModel::LocoFunctionIconRailJoint;

					case 0x08:
						return DataModel::LocoFunctionIconWhistle2;

					case 0x09:
						return DataModel::LocoFunctionIconGearBox;

					case 0x0A:
						return DataModel::LocoFunctionIconSteamBlowOut;

					case 0x0D:
					case 0x10:
						return DataModel::LocoFunctionIconShakingRust;

					case 0x0E:
						return DataModel::LocoFunctionIconGenerator;

					case 0x0F:
						return DataModel::LocoFunctionIconBufferPush;

					case 0x11:
						return DataModel::LocoFunctionIconMusic1;

					case 0x13:
						return DataModel::LocoFunctionIconSteamBlow;

					case 0x14:
						return DataModel::LocoFunctionIconEngine1;

					case 0x2E:
						return DataModel::LocoFunctionIconSand;

					case 0x2F:
						return DataModel::LocoFunctionIconNoBreak;

					default:
						return DataModel::LocoFunctionIconSoundGeneral;
				}

			case 0x08: // background sound
				return DataModel::LocoFunctionIconRunning1;

			case 0x09: // announcement
				switch (symbol2)
				{
					case 0x02:
						return DataModel::LocoFunctionIconStationAnnouncement2;

					case 0x04:
						return DataModel::LocoFunctionIconStationAnnouncement3;

					case 0x05:
						return DataModel::LocoFunctionIconSpeak;

					default:
						return DataModel::LocoFunctionIconStationAnnouncement1;
				}

			case 0x0A: // shunting mode
				return DataModel::LocoFunctionIconShuntingMode;

			case 0x0B: // direct control (inertia off)
				return DataModel::LocoFunctionIconInertia;

			case 0x20: // telex
				switch (symbol2)
				{
					case 0x40:
						return DataModel::LocoFunctionIconTelex2;

					case 0x80:
						return DataModel::LocoFunctionIconTelex1;

					default:
						return DataModel::LocoFunctionIconTelex12;
				}

			case 0x21:
				return DataModel::LocoFunctionIconSmokeGenerator;

			case 0x22: // pantograph
				switch (symbol2)
				{
					case 0x40:
						return DataModel::LocoFunctionIconPanto2;

					case 0x80:
						return DataModel::LocoFunctionIconPanto1;

					default:
						return DataModel::LocoFunctionIconPanto12;
				}

			case 0x23: // high beam
				switch (symbol2)
				{
					case 0x40:
						return DataModel::LocoFunctionIconHeadlightHighBeamReverse;

					default:
						return DataModel::LocoFunctionIconHeadlightHighBeamForward;
				}

			case 0x24:
				return DataModel::LocoFunctionIconBell;

			case 0x25:
				return DataModel::LocoFunctionIconHorn1;

			case 0x26:
				return DataModel::LocoFunctionIconWhistle1;

			case 0x27: // doors
				return ((symbol2 == 0x01) ? DataModel::LocoFunctionIconCloseDoor : DataModel::LocoFunctionIconOpenDoor);

			case 0x28:
				return DataModel::LocoFunctionIconFan;

			case 0x29: // pumps
				switch (symbol2)
				{
					case 0x02:
						return DataModel::LocoFunctionIconFan2;

					case 0x04:
						return DataModel::LocoFunctionIconFillWater;

					case 0x05:
						return DataModel::LocoFunctionIconWaterPump;

					default:
						return DataModel::LocoFunctionIconAirPump;
				}

			case 0x2A:
				return DataModel::LocoFunctionIconShovelCoal;

			case 0x2B: // crane
				switch (symbol2)
				{
					case 0x01:
						return DataModel::LocoFunctionIconUpDown1;

					case 0x02:
						return DataModel::LocoFunctionIconUpDown2;

					case 0x03:
						return DataModel::LocoFunctionIconTurnRight;

					case 0x04:
						return DataModel::LocoFunctionIconLeftRight;

					case 0x05:
						return DataModel::LocoFunctionIconCrane;

					case 0x06:
						return DataModel::LocoFunctionIconMagnet;

					case 0x07:
						return DataModel::LocoFunctionIconUp;

					case 0x08:
						return DataModel::LocoFunctionIconDown;

					case 0x09:
						return DataModel::LocoFunctionIconLeft;

					case 0x0A:
						return DataModel::LocoFunctionIconRight;

					case 0x0C:
						return DataModel::LocoFunctionIconTurnLeft;

					default:
						return DataModel::LocoFunctionIconCraneHook;
				}

			case 0x2C:
				return ((symbol2 == 0x01) ? DataModel::LocoFunctionIconNoSound : DataModel::LocoFunctionIconUp);

			case 0x02: // undefined
			case 0x06: // mechanical function
			case 0x1F: // user defined
			default:
				return DataModel::LocoFunctionIconDefault;
		}
	}

	string DecoderHandlerMfx::MfxFallbackName(const Address address)
	{
		return "mfx loco " + std::to_string(address);
	}

	void DecoderHandlerMfx::ReadCVValue(DecoderDataMfx& decoder, const CvNumber cv, const CvIndex index, const uint8_t count)
	{
		decoder.readCv = cv;
		decoder.readIndex = index;
		ReadMfxCVValue(decoder.sid, cv, index, count);
	}

	void DecoderHandlerMfx::ReadNextIndex(DecoderDataMfx& decoder)
	{
		++decoder.readIndex;

		// Multibyte reads always start at a multiple of 4 and read 4 indexes.
		// Otherwise the index is already requested by a multibyte read: just wait for the value.
		if ((decoder.readIndex & 0x03) == 0)
		{
			ReadMfxCVValue(decoder.sid, decoder.readCv, decoder.readIndex, 4);
		}
	}

	void DecoderHandlerMfx::SaveMfxLoco(const DecoderDataMfx& decoder)
	{
		// Without UID (e.g. manual read via SID) only save if explicitly requested via manual import.
		if (decoder.uid == 0 && !decoder.forceSave)
		{
			return;
		}

		std::vector<DataModel::LocoFunctionEntry> functions = decoder.GetLocoFunctions();
		if (functions.empty())
		{
			DataModel::LocoFunctionEntry light;
			light.nr = 0;
			light.type = DataModel::LocoFunctionTypePermanent;
			light.icon = DataModel::LocoFunctionIconLight;
			light.timer = 0;
			light.state = DataModel::LocoFunctionStateOff;
			functions.push_back(light);
		}

		// 1. Pruefen ob eine Lok mit dieser mfx UID bereits existiert
		if (decoder.uid != 0)
		{
			DataModel::LocoConfig existingByUid = manager->GetLocoByMfxUid(decoder.uid);
			if (existingByUid.GetType() == LocoTypeLoco)
			{
				if (existingByUid.GetAddress() != decoder.sid || existingByUid.GetControlID() != controlID)
				{
					existingByUid.SetControlID(controlID);
					existingByUid.SetAddress(decoder.sid);
					string res;
					if (manager->LocoSave(existingByUid, res))
					{
						logger->Info("mfx-Lok '{0}' aktualisiert (neue Adresse {1})", existingByUid.GetName(), decoder.sid);
						SetMfxLiveStatus("OK: '" + existingByUid.GetName() + "' (#" + std::to_string(decoder.sid) + ") aktualisiert", 100, false);
					}
				}
				else
				{
					SetMfxLiveStatus("OK: '" + existingByUid.GetName() + "' (#" + std::to_string(decoder.sid) + ") bereits aktuell", 100, false);
				}
				return;
			}
		}

		const string locoName = decoder.name.empty() ? MfxFallbackName(decoder.sid) : decoder.name;

		// 2. Falls bereits eine mfx-Lok mit exakt diesem Namen existiert:
		// bestehende Lok aktualisieren statt ein Duplikat anzulegen (Bild & Antrieb bleiben erhalten).
		DataModel::LocoConfig existingByName = manager->GetLocoByName(locoName);
		if (existingByName.IsValid() && existingByName.GetProtocol() == ProtocolMFX)
		{
			existingByName.SetControlID(controlID);
			existingByName.SetAddress(decoder.sid);
			if (decoder.uid != 0)
			{
				existingByName.SetMfxUid(decoder.uid);
			}
			if (decoder.forceSave)
			{
				existingByName.SetFunctionStates(functions);
			}
			string res;
			if (manager->LocoSave(existingByName, res))
			{
				logger->Info("mfx-Lok '{0}' ueber Namen wiedererkannt & aktualisiert (Adresse {1}, {2} Funktionen)", locoName, decoder.sid, functions.size());
				SetMfxLiveStatus("OK: '" + locoName + "' (#" + std::to_string(decoder.sid) + ", " + std::to_string(functions.size()) + " Fkt.) aktualisiert", 100, false);
			}
			return;
		}

		DataModel::LocoConfig loco(LocoTypeLoco);
		loco.SetName(locoName);
		loco.SetControlID(controlID);
		loco.SetProtocol(ProtocolMFX);
		loco.SetAddress(decoder.sid);
		loco.SetMfxUid(decoder.uid);
		loco.SetServerAddress(loco.GetLocoID());
		loco.SetFunctionStates(functions);
		string result;
		if (manager->LocoSave(loco, result))
		{
			logger->Info("mfx-Lok '{0}' (Adresse {1}, {2} Funktionen) automatisch uebernommen", locoName, decoder.sid, functions.size());
			SetMfxLiveStatus("OK: '" + locoName + "' (#" + std::to_string(decoder.sid) + ", " + std::to_string(functions.size()) + " Fkt.) gespeichert!", 100, false);
		}
		else
		{
			logger->Info("mfx-Lok '{0}' konnte nicht gespeichert werden: {1}", locoName, result);
			SetMfxLiveStatus("Fehler beim Speichern von '" + locoName + "': " + result, -1, false);
		}
	}
}} // namespace
