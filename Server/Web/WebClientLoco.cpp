/*
RailControl - Model Railway Control Software

Copyright (c) 2017-2026 by Teddy / Dominik Mahrer - www.railcontrol.org

RailControl is free software; you can redistribute it and/or modify it
under the terms of the GNU General Public License as published by the
Free Software Foundation; either version 3, or (at your option) any
later version.

RailControl is distributed in the hope that it will be useful, but
WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
See the GNU General Public License for more details.

You should have received a copy of the GNU General Public License
along with RailControl; see the file LICENCE. If not see
<http://www.gnu.org/licenses/>.
*/

#include <algorithm>
#include <chrono>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <fstream>
#include <locale>
#include <map>
#include <mutex>
#include <set>
#include <sstream>
#include <string>
#include <unistd.h>
#include <vector>
#ifdef __linux__
#include <arpa/inet.h>
#include <dirent.h>
#include <limits.h>
#include <ifaddrs.h>
#include <net/if.h>
#endif

#include "DataModel/DataModel.h"
#include "DataModel/LocoConfig.h"
#include "DataModel/LocoFunctions.h"
#include "DataModel/ObjectIdentifier.h"
#include "Hardware/Protocols/DecoderHandlerMfx.h"
#include "RailControl.h"
#include "Server/Web/HtmlTagButtonCancel.h"
#include "Server/Web/HtmlTagButtonCommand.h"
#include "Server/Web/HtmlTagButtonCommandPressRelease.h"
#include "Server/Web/HtmlTagButtonCommandToggle.h"
#include "Server/Web/HtmlTagButtonCommandWide.h"
#include "Server/Web/HtmlTagButtonOK.h"
#include "Server/Web/HtmlTagButtonPopup.h"
#include "Server/Web/HtmlTagButtonPopupWide.h"
#include "Server/Web/HtmlTagImage.h"
#include "Server/Web/HtmlTagInputHidden.h"
#include "Server/Web/HtmlTagInputImageWithLabel.h"
#include "Server/Web/HtmlTagSignal.h"
#include "Server/Web/HtmlTagInputIntegerWithLabel.h"
#include "Server/Web/HtmlTagInputSliderLocoSpeed.h"
#include "Server/Web/HtmlTagInputTextWithLabel.h"
#include "Server/Web/WebClientLoco.h"
#include "Server/Web/WebClientStatic.h"
#include "Utils/Integer.h"
#include "Utils/Utils.h"

using namespace DataModel;
using std::map;
using std::string;
using std::to_string;
using std::vector;

namespace Server { namespace Web
{
	void WebClientLoco::RegisterCommands(WebClientCommands& commands)
	{
		commands.Add("loco", [this](const Arguments& arguments) { HandleLoco(arguments); });
		commands.Add("locospeed", [this](const Arguments& arguments) { HandleLocoBaseSpeed(arguments); });
		commands.Add("locoorientation", [this](const Arguments& arguments) { HandleLocoBaseOrientation(arguments); });
		commands.Add("locofunction", [this](const Arguments& arguments) { HandleLocoFunction(arguments); });
		commands.Add("locoedit", [this](const Arguments& arguments) { HandleLocoEdit(arguments); });
		commands.AddWithPostFile("locosave", [this](const Arguments& arguments, const string& postFile) { HandleLocoSave(arguments, postFile); });
		commands.Add("locolist", [this](const Arguments&) { HandleLocoList(); });
		commands.Add("locoaskdelete", [this](const Arguments& arguments) { HandleLocoAskDelete(arguments); });
		commands.Add("locodelete", [this](const Arguments& arguments) { HandleLocoDelete(arguments); });
		commands.Add("lococachedelete", [this](const Arguments& arguments) { HandleLocoCacheDelete(arguments); });
		commands.Add("locorelease", [this](const Arguments& arguments) { HandleLocoRelease(arguments); });
		commands.Add("locoaddtimetable", [this](const Arguments& arguments) { HandleLocoAddTimeTable(arguments); });
		commands.Add("locoselector", [this](const Arguments& arguments) { HandleLocoSelector(arguments); });
		commands.Add("locodirectspeed", [this](const Arguments& arguments) { HandleLocoDirectSpeed(arguments); });
		commands.Add("locodirectorientation", [this](const Arguments& arguments) { HandleLocoDirectOrientation(arguments); });
		commands.Add("locodirectfunction", [this](const Arguments& arguments) { HandleLocoDirectFunction(arguments); });
		commands.Add("mfxmaster", [this](const Arguments& arguments) { HandleMfxMaster(arguments); });
		commands.Add("mfxrenumber", [this](const Arguments&) { HandleMfxRenumber(); });
		commands.Add("mfxverify", [this](const Arguments& arguments) { HandleMfxVerify(arguments); });
		commands.Add("mfxconfigread", [this](const Arguments& arguments) { HandleMfxConfigRead(arguments); });
		commands.Add("mfxconfigget", [this](const Arguments& arguments) { HandleMfxConfigGet(arguments); });
		commands.Add("mfxconfigwrite", [this](const Arguments& arguments) { HandleMfxConfigWrite(arguments); });
		commands.Add("dccmappingread", [this](const Arguments& arguments) { HandleDccMappingRead(arguments); });
		commands.Add("dccmappingwrite", [this](const Arguments& arguments) { HandleDccMappingWrite(arguments); });
		commands.Add("trackprotocols", [this](const Arguments& arguments) { HandleTrackProtocols(arguments); });
		commands.Add("uilanguage", [this](const Arguments& arguments) { HandleUiLanguage(arguments); });
		commands.Add("camerasettings", [this](const Arguments& arguments) { HandleCameraSettings(arguments); });
		commands.Add("locodiscover", [this](const Arguments& arguments) { HandleLocoDiscover(arguments); });
		commands.Add("uistatus", [this](const Arguments& arguments) { HandleUiStatus(arguments); });
		commands.Add("checklocoaddress", [this](const Arguments& arguments) { HandleCheckLocoAddress(arguments); });
	}

	Protocol WebClientLoco::ParseProtocolArgument(const string& raw)
	{
		const string lower = Utils::Utils::StringToLower(raw);
		if (lower == "mm")
		{
			return ProtocolMM;
		}
		if (lower == "mm1")
		{
			return ProtocolMM1;
		}
		if (lower == "mm2")
		{
			return ProtocolMM2;
		}
		if (lower == "dcc")
		{
			return ProtocolDCC;
		}
		if (lower == "mfx")
		{
			return ProtocolMFX;
		}
		const int numeric = Utils::Integer::StringToInteger(raw, ProtocolNone);
		if (numeric > ProtocolNone && numeric <= ProtocolEnd)
		{
			return static_cast<Protocol>(numeric);
		}
		return ProtocolNone;
	}

	string WebClientLoco::EscapeJsonString(const string& input)
	{
		string out;
		out.reserve(input.size() + 8);
		for (const char c : input)
		{
			switch (c)
			{
				case '"': out += "\\\""; break;
				case '\\': out += "\\\\"; break;
				case '\b': out += "\\b"; break;
				case '\f': out += "\\f"; break;
				case '\n': out += "\\n"; break;
				case '\r': out += "\\r"; break;
				case '\t': out += "\\t"; break;
				default:
					if (static_cast<unsigned char>(c) < 0x20)
					{
						out += ' ';
					}
					else
					{
						out += c;
					}
					break;
			}
		}
		return out;
	}

	void WebClientLoco::HandleLocoDirectSpeed(const map<string, string>& arguments)
	{
		ControlID controlID = Utils::Utils::GetIntegerMapEntry(arguments, "control", ControlIdNone);
		if (controlID == ControlIdNone)
		{
			controlID = manager.GetPossibleControlForLoco();
		}
		const Protocol protocol = ParseProtocolArgument(Utils::Utils::GetStringMapEntry(arguments, "protocol"));
		const Address address = Utils::Utils::GetIntegerMapEntry(arguments, "address", AddressNone);
		const Speed speed = Utils::Utils::GetIntegerMapEntry(arguments, "speed", MinSpeed);
		if (controlID == ControlIdNone || protocol == ProtocolNone || address == AddressNone)
		{
			client.ReplyHtmlWithHeaderAndParagraph("Invalid direct loco parameters");
			return;
		}
		const bool ok = manager.LocoDirectSpeed(controlID, protocol, address, speed);
		client.ReplyHtmlWithHeaderAndParagraph(ok ? "Direct speed set" : "Direct speed failed");
	}

	void WebClientLoco::HandleLocoDirectOrientation(const map<string, string>& arguments)
	{
		ControlID controlID = Utils::Utils::GetIntegerMapEntry(arguments, "control", ControlIdNone);
		if (controlID == ControlIdNone)
		{
			controlID = manager.GetPossibleControlForLoco();
		}
		const Protocol protocol = ParseProtocolArgument(Utils::Utils::GetStringMapEntry(arguments, "protocol"));
		const Address address = Utils::Utils::GetIntegerMapEntry(arguments, "address", AddressNone);
		const Orientation orientation = (Utils::Utils::GetBoolMapEntry(arguments, "on") ? OrientationRight : OrientationLeft);
		if (controlID == ControlIdNone || protocol == ProtocolNone || address == AddressNone)
		{
			client.ReplyHtmlWithHeaderAndParagraph("Invalid direct loco parameters");
			return;
		}
		const bool ok = manager.LocoDirectOrientation(controlID, protocol, address, orientation);
		client.ReplyHtmlWithHeaderAndParagraph(ok ? "Direct orientation set" : "Direct orientation failed");
	}

	void WebClientLoco::HandleLocoDirectFunction(const map<string, string>& arguments)
	{
		ControlID controlID = Utils::Utils::GetIntegerMapEntry(arguments, "control", ControlIdNone);
		if (controlID == ControlIdNone)
		{
			controlID = manager.GetPossibleControlForLoco();
		}
		const Protocol protocol = ParseProtocolArgument(Utils::Utils::GetStringMapEntry(arguments, "protocol"));
		const Address address = Utils::Utils::GetIntegerMapEntry(arguments, "address", AddressNone);
		const DataModel::LocoFunctionNr function = static_cast<DataModel::LocoFunctionNr>(Utils::Utils::GetIntegerMapEntry(arguments, "function", 0));
		const DataModel::LocoFunctionState state = static_cast<DataModel::LocoFunctionState>(Utils::Utils::GetBoolMapEntry(arguments, "on"));
		if (controlID == ControlIdNone || protocol == ProtocolNone || address == AddressNone)
		{
			client.ReplyHtmlWithHeaderAndParagraph("Invalid direct loco parameters");
			return;
		}
		const bool ok = manager.LocoDirectFunctionState(controlID, protocol, address, function, state);
		client.ReplyHtmlWithHeaderAndParagraph(ok ? "Direct function set" : "Direct function failed");
	}

	void WebClientLoco::HandleMfxMaster(const map<string, string>& arguments)
	{
		const bool enabled = Utils::Utils::GetBoolMapEntry(arguments, "on", true);
		manager.SetMfxMasterEnabled(enabled);
		client.ReplyHtmlWithHeaderAndParagraph(enabled ? "mfx-Master enabled" : "mfx-Master disabled");
	}

	void WebClientLoco::HandleMfxRenumber()
	{
		const unsigned int count = manager.RenumberMfxLocos();
		const string msg = "mfx-Adressen neu nummeriert (" + to_string(count) + " Loks ab #1) — mfx-Scan gestartet";
		Hardware::Protocols::DecoderHandlerMfx::SetMfxLiveStatus(msg, 20, true);
		client.ReplyHtmlWithHeaderAndParagraph(msg);
	}

	void WebClientLoco::HandleMfxVerify(const map<string, string>& arguments)
	{
		if (manager.Booster() != BoosterStateGo)
		{
			Hardware::Protocols::DecoderHandlerMfx::SetMfxLiveStatus("mfx-Pruefung nicht moeglich: Gleisspannung ist AUS", -1, false);
			client.ReplyHtmlWithHeaderAndParagraph("Booster is off");
			return;
		}
		const LocoID locoId = static_cast<LocoID>(Utils::Utils::GetIntegerMapEntry(arguments, "loco", LocoNone));
		if (locoId != LocoNone)
		{
			const DataModel::LocoConfig loco = manager.GetLoco(locoId);
			if (loco.GetType() == LocoTypeLoco && loco.GetProtocol() == ProtocolMFX && loco.GetMfxUid() != 0 && loco.GetAddress() != AddressNone)
			{
				Hardware::Protocols::DecoderHandlerMfx::RequestMfxVerifySingle(loco.GetMfxUid(), loco.GetAddress());
				client.ReplyHtmlWithHeaderAndParagraph("mfx single verify requested");
				return;
			}
			client.ReplyHtmlWithHeaderAndParagraph("not an mfx loco");
			return;
		}
		Hardware::Protocols::DecoderHandlerMfx::RequestMfxVerifyAll();
		client.ReplyHtmlWithHeaderAndParagraph("mfx verify requested");
	}

	void WebClientLoco::HandleMfxConfigRead(const map<string, string>& arguments)
	{
		const LocoID locoId = static_cast<LocoID>(Utils::Utils::GetIntegerMapEntry(arguments, "loco", LocoNone));
		const DataModel::LocoConfig loco = manager.GetLoco(locoId);
		if (loco.GetType() != LocoTypeLoco || loco.GetProtocol() != ProtocolMFX || loco.GetAddress() == AddressNone)
		{
			client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":false,\"error\":\"Invalid mfx loco\"}"));
			return;
		}
		manager.ProgramReadMfx(loco.GetControlID(), loco.GetAddress());
		client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":true,\"sid\":" + to_string(loco.GetAddress()) + "}"));
	}

	void WebClientLoco::HandleMfxConfigGet(const map<string, string>& arguments)
	{
		const LocoID locoId = static_cast<LocoID>(Utils::Utils::GetIntegerMapEntry(arguments, "loco", LocoNone));
		const DataModel::LocoConfig loco = manager.GetLoco(locoId);
		if (loco.GetType() != LocoTypeLoco || loco.GetProtocol() != ProtocolMFX || loco.GetAddress() == AddressNone)
		{
			client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":false,\"cached\":false}"));
			return;
		}
		Hardware::Protocols::DecoderDataMfx cfg;
		const bool cached = Hardware::Protocols::DecoderHandlerMfx::GetCachedMfxConfig(loco.GetAddress(), cfg);
		const Hardware::Protocols::DecoderHandlerMfx::MfxLiveStatus st = Hardware::Protocols::DecoderHandlerMfx::GetMfxLiveStatus();
		string json = "{\"ok\":true,\"cached\":";
		json += (cached ? "true" : "false");
		json += ",\"sid\":" + to_string(loco.GetAddress());
		json += ",\"reading\":" + string(st.active ? "true" : "false");
		json += ",\"progress\":" + to_string(st.progress);
		json += ",\"status\":\"" + EscapeJsonString(st.text) + "\"";
		json += ",\"mfxOnlineCount\":" + to_string(Hardware::Protocols::DecoderHandlerMfx::GetMfxOnlineCount());
		if (cached)
		{
			json += ",\"name\":\"" + EscapeJsonString(cfg.name) + "\"";
			json += ",\"nameCv\":" + to_string(cfg.nameCv);
			json += ",\"manufacturer\":" + to_string(cfg.manufacturer & 0xFF);
			json += ",\"product\":" + to_string(cfg.product);
			json += ",\"mappingVersion\":" + to_string(cfg.functionMappingVersion);
			json += ",\"accelBrakeCv\":" + to_string(cfg.accelBrakeCv);
			json += ",\"accel\":" + to_string(cfg.accel);
			json += ",\"brake\":" + to_string(cfg.brake);
			json += ",\"speedCv\":" + to_string(cfg.speedCv);
			json += ",\"vmin\":" + to_string(cfg.vmin);
			json += ",\"vmax\":" + to_string(cfg.vmax);
			json += ",\"trimCv\":" + to_string(cfg.trimCv);
			json += ",\"trimFwd\":" + to_string(cfg.trimFwd);
			json += ",\"trimRev\":" + to_string(cfg.trimRev);
			json += ",\"volumeCv\":" + to_string(cfg.volumeCv);
			json += ",\"volume\":" + to_string(cfg.volume);
			json += ",\"mappings\":[";
			const size_t maxF = (cfg.functionMappingVersion <= 1) ? 16 : DataModel::NumberOfLocoFunctions;
			bool first = true;
			for (size_t i = 0; i < cfg.functionMappings.size() && i < maxF; ++i)
			{
				const auto& m = cfg.functionMappings[i];
				if (!first) json += ",";
				first = false;
				json += "{\"nr\":" + to_string(i)
					+ ",\"symbolCv\":" + to_string(m.symbolCv)
					+ ",\"moment\":" + string(m.type == DataModel::LocoFunctionTypeMoment ? "true" : "false")
					+ ",\"group\":" + to_string(m.group)
					+ ",\"symbol1\":" + to_string(m.symbol1)
					+ ",\"symbol2\":" + to_string(m.symbol2)
					+ ",\"icon\":" + to_string(static_cast<int>(m.icon))
					+ ",\"forwardCv\":" + to_string(m.forwardCv)
					+ ",\"fwd1\":" + to_string(m.fwdByte1)
					+ ",\"fwd2\":" + to_string(m.fwdByte2)
					+ ",\"fwd3\":" + to_string(m.fwdByte3)
					+ ",\"reverseCv\":" + to_string(m.reverseCv)
					+ ",\"rev1\":" + to_string(m.revByte1)
					+ ",\"rev2\":" + to_string(m.revByte2)
					+ ",\"rev3\":" + to_string(m.revByte3)
					+ "}";
			}
			json += "]";
			json += ",\"hardwareOutputs\":[";
			bool firstHo = true;
			for (size_t i = 0; i < cfg.hardwareOutputs.size(); ++i)
			{
				const auto& ho = cfg.hardwareOutputs[i];
				if (!firstHo) json += ",";
				firstHo = false;
				json += "{\"nr\":" + to_string(i)
					+ ",\"cv\":" + to_string(ho.cv)
					+ ",\"eventId\":" + to_string(static_cast<unsigned int>(ho.eventId))
					+ ",\"modeIdx\":" + to_string(static_cast<unsigned int>(ho.modeIdx))
					+ ",\"intensityIdx\":" + to_string(static_cast<unsigned int>(ho.intensityIdx))
					+ ",\"periodIdx\":" + to_string(static_cast<unsigned int>(ho.periodIdx))
					+ ",\"mode\":" + to_string(static_cast<unsigned int>(ho.mode))
					+ ",\"intensity\":" + to_string(static_cast<unsigned int>(ho.intensity))
					+ ",\"period\":" + to_string(static_cast<unsigned int>(ho.period))
					+ "}";
			}
			json += "]";
			json += ",\"msd3Mappings\":[";
			bool firstMr = true;
			for (size_t i = 0; i < cfg.msd3Mappings.size(); ++i)
			{
				const auto& r = cfg.msd3Mappings[i];
				if (!firstMr) json += ",";
				firstMr = false;
				json += "{\"row\":" + to_string(r.row)
					+ ",\"cv\":" + to_string(r.cv)
					+ ",\"idx\":" + to_string(static_cast<unsigned int>(r.baseIndex))
					+ ",\"trigger\":" + to_string(static_cast<unsigned int>(r.trigger))
					+ ",\"cond\":" + to_string(static_cast<unsigned int>(r.condition))
					+ ",\"event\":" + to_string(static_cast<unsigned int>(r.event))
					+ "}";
			}
			json += "]";
			json += ",\"soundSlots\":[";
			bool firstSs = true;
			for (size_t i = 0; i < cfg.soundSlots.size(); ++i)
			{
				const auto& ss = cfg.soundSlots[i];
				if (!firstSs) json += ",";
				firstSs = false;
				json += "{\"nr\":" + to_string(i + 1)
					+ ",\"cv\":" + to_string(ss.cv)
					+ ",\"eventId\":" + to_string(static_cast<unsigned int>(ss.eventId))
					+ ",\"slotType\":" + to_string(static_cast<unsigned int>(ss.slotType))
					+ ",\"volume\":" + to_string(static_cast<unsigned int>(ss.volume))
					+ "}";
			}
			json += "]";
		}
		json += "}";
		client.ReplyHtmlWithHeader(HtmlTag().AddContent(json));
	}

	void WebClientLoco::HandleMfxConfigWrite(const map<string, string>& arguments)
	{
		const LocoID locoId = static_cast<LocoID>(Utils::Utils::GetIntegerMapEntry(arguments, "loco", LocoNone));
		const int cvNum = Utils::Utils::GetIntegerMapEntry(arguments, "cv", -1);
		const int cvIdx = Utils::Utils::GetIntegerMapEntry(arguments, "index", -1);
		const int cvVal = Utils::Utils::GetIntegerMapEntry(arguments, "value", -1);
		const DataModel::LocoConfig loco = manager.GetLoco(locoId);
		if (loco.GetType() != LocoTypeLoco || loco.GetProtocol() != ProtocolMFX || loco.GetAddress() == AddressNone)
		{
			client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":false,\"error\":\"Invalid mfx loco\"}"));
			return;
		}
		if (cvNum < 0 || cvNum > 0x3FF || cvIdx < 0 || cvIdx > 0x3F || cvVal < 0 || cvVal > 255)
		{
			client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":false,\"error\":\"Invalid CV parameters\"}"));
			return;
		}
		const bool doVerify = Utils::Utils::GetBoolMapEntry(arguments, "verify", true);
		const CvNumber combinedCv = static_cast<CvNumber>(((cvIdx & 0x3F) << 10) | (cvNum & 0x3FF));
		manager.ProgramWrite(loco.GetControlID(), ProgramModeMfx, loco.GetAddress(), combinedCv, static_cast<CvValue>(cvVal));
		Hardware::Protocols::DecoderHandlerMfx::UpdateCachedMfxCv(loco.GetAddress(), static_cast<CvNumber>(cvNum), static_cast<CvIndex>(cvIdx), static_cast<CvValue>(cvVal));

		// Keep RailControl's Loco DB immediately in sync when function symbols/types or decoder name are edited
		{
			Hardware::Protocols::DecoderDataMfx updatedCfg;
			if (Hardware::Protocols::DecoderHandlerMfx::GetCachedMfxConfig(loco.GetAddress(), updatedCfg))
			{
				bool syncLoco = false;
				DataModel::LocoConfig locoCopy = loco;
				if (updatedCfg.nameCv != 0 && updatedCfg.nameCv == static_cast<CvNumber>(cvNum) && !updatedCfg.name.empty() && updatedCfg.name != locoCopy.GetName())
				{
					locoCopy.SetName(updatedCfg.name);
					syncLoco = true;
				}
				for (const auto& m : updatedCfg.functionMappings)
				{
					if (m.symbolCv != 0 && m.symbolCv == static_cast<CvNumber>(cvNum))
					{
						locoCopy.SetFunctionStates(updatedCfg.GetLocoFunctions());
						syncLoco = true;
						break;
					}
				}
				if (syncLoco)
				{
					string saveRes;
					manager.LocoSave(locoCopy, saveRes);
				}
			}
		}

		if (!doVerify)
		{
			client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":true,\"verified\":false,\"cv\":" + to_string(cvNum) + ",\"index\":" + to_string(cvIdx) + ",\"value\":" + to_string(cvVal) + "}"));
			return;
		}

		// Wait briefly for the mfx decoder to commit the write, then read back this single CV to verify.
		Utils::Utils::SleepForMilliseconds(200);
		Hardware::Protocols::DecoderHandlerMfx::BeginMfxCvVerify(loco.GetAddress(), combinedCv);
		manager.ProgramRead(loco.GetControlID(), ProgramModeMfx, loco.GetAddress(), combinedCv);
		CvValue actualVal = 0;
		const bool gotReply = Hardware::Protocols::DecoderHandlerMfx::WaitMfxCvVerify(loco.GetAddress(), combinedCv, actualVal, 1800);
		const bool verified = gotReply && (static_cast<int>(actualVal) == cvVal);
		const bool mismatch = gotReply && (static_cast<int>(actualVal) != cvVal);
		const bool timeout = !gotReply;
		string resp = "{\"ok\":true,\"cv\":" + to_string(cvNum)
			+ ",\"index\":" + to_string(cvIdx)
			+ ",\"value\":" + to_string(cvVal)
			+ ",\"verified\":" + string(verified ? "true" : "false")
			+ ",\"mismatch\":" + string(mismatch ? "true" : "false")
			+ ",\"timeout\":" + string(timeout ? "true" : "false");
		if (gotReply)
		{
			resp += ",\"actual\":" + to_string(static_cast<unsigned int>(actualVal));
		}
		resp += "}";
		client.ReplyHtmlWithHeader(HtmlTag().AddContent(resp));
	}

	void WebClientLoco::HandleDccMappingRead(const map<string, string>& arguments)
	{
		const int onlineCount = Hardware::Protocols::DecoderHandlerMfx::GetMfxOnlineCount();
		if (onlineCount > 1)
		{
			client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":false,\"blocked\":true,\"onlineCount\":" + to_string(onlineCount) + ",\"error\":\"Gesperrt: Es sind " + to_string(onlineCount) + " Loks auf dem Gleis erkannt\"}"));
			return;
		}
		const bool confirmed = Utils::Utils::GetBoolMapEntry(arguments, "confirm", false);
		if (!confirmed)
		{
			client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":false,\"blocked\":true,\"onlineCount\":" + to_string(onlineCount) + ",\"error\":\"Bitte zuerst bestaetigen, dass nur 1 Lok auf dem Gleis steht\"}"));
			return;
		}
		const LocoID locoId = static_cast<LocoID>(Utils::Utils::GetIntegerMapEntry(arguments, "loco", LocoNone));
		ControlID controlID = static_cast<ControlID>(Utils::Utils::GetIntegerMapEntry(arguments, "control", ControlNone));
		if (locoId != LocoNone)
		{
			const DataModel::LocoConfig loco = manager.GetLoco(locoId);
			if (loco.GetControlID() != ControlNone)
			{
				controlID = loco.GetControlID();
			}
		}
		if (controlID == ControlNone)
		{
			controlID = manager.GetPossibleControlForLoco();
		}
		if (controlID == ControlNone)
		{
			client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":false,\"error\":\"No control available\"}"));
			return;
		}

		const string type = Utils::Utils::StringToLower(Utils::Utils::GetStringMapEntry(arguments, "type", "msd3"));
		const int row = Utils::Utils::GetIntegerMapEntry(arguments, "row", 0);

		auto readDccDirect = [&](const CvNumber cv, CvValue& outVal) -> bool {
			Manager::BeginDccCvRead(cv);
			manager.ProgramRead(controlID, ProgramModeDccDirect, 0, cv);
			return Manager::WaitDccCvRead(cv, outVal, 3000);
		};

		if (type == "msd3")
		{
			if (row < 0 || row >= 80)
			{
				client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":false,\"error\":\"Invalid mSD3 row (0..79)\"}"));
				return;
			}
			manager.ProgramWrite(controlID, ProgramModeDccDirect, 0, 31, 17);
			Utils::Utils::SleepForMilliseconds(220);
			manager.ProgramWrite(controlID, ProgramModeDccDirect, 0, 32, 0);
			Utils::Utils::SleepForMilliseconds(220);

			const CvNumber cvTrig = static_cast<CvNumber>(260 + row * 3);
			const CvNumber cvCond = static_cast<CvNumber>(261 + row * 3);
			const CvNumber cvEvt = static_cast<CvNumber>(262 + row * 3);
			CvValue vTrig = 0, vCond = 0, vEvt = 0;
			const bool ok1 = readDccDirect(cvTrig, vTrig);
			const bool ok2 = ok1 && readDccDirect(cvCond, vCond);
			const bool ok3 = ok2 && readDccDirect(cvEvt, vEvt);

			string json = "{\"ok\":" + string(ok3 ? "true" : "false")
				+ ",\"type\":\"msd3\",\"row\":" + to_string(row)
				+ ",\"cv31\":17,\"cv32\":0"
				+ ",\"triggerCv\":" + to_string(cvTrig) + ",\"trigger\":" + to_string(static_cast<unsigned int>(vTrig))
				+ ",\"condCv\":" + to_string(cvCond) + ",\"cond\":" + to_string(static_cast<unsigned int>(vCond))
				+ ",\"eventCv\":" + to_string(cvEvt) + ",\"event\":" + to_string(static_cast<unsigned int>(vEvt));
			if (!ok3)
			{
				json += ",\"error\":\"Timeout beim DCC-Lesen (steht die Lok im DCC-Programmiermodus alleine auf dem Gleis?)\"";
			}
			json += "}";
			client.ReplyHtmlWithHeader(HtmlTag().AddContent(json));
			return;
		}
		else if (type == "esu")
		{
			if (row < 0 || row >= 72)
			{
				client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":false,\"error\":\"Invalid ESU row (0..71)\"}"));
				return;
			}
			const CvValue cv32 = static_cast<CvValue>(3 + (row / 16));
			const CvNumber baseCv = static_cast<CvNumber>(257 + (row % 16) * 16);
			manager.ProgramWrite(controlID, ProgramModeDccDirect, 0, 31, 16);
			Utils::Utils::SleepForMilliseconds(220);
			manager.ProgramWrite(controlID, ProgramModeDccDirect, 0, 32, cv32);
			Utils::Utils::SleepForMilliseconds(220);

			CvValue ctrlA = 0, ctrlB = 0, ctrlC = 0, outK = 0, outL = 0, logicN = 0, soundP = 0;
			bool ok = readDccDirect(baseCv + 0, ctrlA);
			ok = ok && readDccDirect(baseCv + 1, ctrlB);
			ok = ok && readDccDirect(baseCv + 2, ctrlC);
			ok = ok && readDccDirect(baseCv + 10, outK);
			ok = ok && readDccDirect(baseCv + 11, outL);
			ok = ok && readDccDirect(baseCv + 13, logicN);
			ok = ok && readDccDirect(baseCv + 15, soundP);

			string json = "{\"ok\":" + string(ok ? "true" : "false")
				+ ",\"type\":\"esu\",\"row\":" + to_string(row)
				+ ",\"cv31\":16,\"cv32\":" + to_string(static_cast<unsigned int>(cv32))
				+ ",\"baseCv\":" + to_string(baseCv)
				+ ",\"ctrlA\":" + to_string(static_cast<unsigned int>(ctrlA))
				+ ",\"ctrlB\":" + to_string(static_cast<unsigned int>(ctrlB))
				+ ",\"ctrlC\":" + to_string(static_cast<unsigned int>(ctrlC))
				+ ",\"outK\":" + to_string(static_cast<unsigned int>(outK))
				+ ",\"outL\":" + to_string(static_cast<unsigned int>(outL))
				+ ",\"logicN\":" + to_string(static_cast<unsigned int>(logicN))
				+ ",\"soundP\":" + to_string(static_cast<unsigned int>(soundP));
			if (!ok)
			{
				json += ",\"error\":\"Timeout beim DCC-Lesen (steht der ESU-Decoder alleine auf dem Gleis?)\"";
			}
			json += "}";
			client.ReplyHtmlWithHeader(HtmlTag().AddContent(json));
			return;
		}

		client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":false,\"error\":\"Unknown mapping type\"}"));
	}

	void WebClientLoco::HandleDccMappingWrite(const map<string, string>& arguments)
	{
		const int onlineCount = Hardware::Protocols::DecoderHandlerMfx::GetMfxOnlineCount();
		if (onlineCount > 1)
		{
			client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":false,\"blocked\":true,\"onlineCount\":" + to_string(onlineCount) + ",\"error\":\"Gesperrt: Es sind " + to_string(onlineCount) + " Loks auf dem Gleis erkannt\"}"));
			return;
		}
		const bool confirmed = Utils::Utils::GetBoolMapEntry(arguments, "confirm", false);
		if (!confirmed)
		{
			client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":false,\"blocked\":true,\"onlineCount\":" + to_string(onlineCount) + ",\"error\":\"Bitte zuerst bestaetigen, dass nur 1 Lok auf dem Gleis steht\"}"));
			return;
		}
		const LocoID locoId = static_cast<LocoID>(Utils::Utils::GetIntegerMapEntry(arguments, "loco", LocoNone));
		ControlID controlID = static_cast<ControlID>(Utils::Utils::GetIntegerMapEntry(arguments, "control", ControlNone));
		if (locoId != LocoNone)
		{
			const DataModel::LocoConfig loco = manager.GetLoco(locoId);
			if (loco.GetControlID() != ControlNone)
			{
				controlID = loco.GetControlID();
			}
		}
		if (controlID == ControlNone)
		{
			controlID = manager.GetPossibleControlForLoco();
		}
		if (controlID == ControlNone)
		{
			client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":false,\"error\":\"No control available\"}"));
			return;
		}

		const string type = Utils::Utils::StringToLower(Utils::Utils::GetStringMapEntry(arguments, "type", "msd3"));
		const int row = Utils::Utils::GetIntegerMapEntry(arguments, "row", 0);

		auto readDccDirect = [&](const CvNumber cv, CvValue& outVal) -> bool {
			Manager::BeginDccCvRead(cv);
			manager.ProgramRead(controlID, ProgramModeDccDirect, 0, cv);
			return Manager::WaitDccCvRead(cv, outVal, 3000);
		};

		if (type == "msd3")
		{
			if (row < 0 || row >= 80)
			{
				client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":false,\"error\":\"Invalid mSD3 row (0..79)\"}"));
				return;
			}
			const int trig = Utils::Utils::GetIntegerMapEntry(arguments, "trigger", -1);
			const int cond = Utils::Utils::GetIntegerMapEntry(arguments, "cond", -1);
			const int evt = Utils::Utils::GetIntegerMapEntry(arguments, "event", -1);
			if (trig < 0 || trig > 255 || cond < 0 || cond > 255 || evt < 0 || evt > 255)
			{
				client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":false,\"error\":\"Invalid mSD3 values\"}"));
				return;
			}
			manager.ProgramWrite(controlID, ProgramModeDccDirect, 0, 31, 17);
			Utils::Utils::SleepForMilliseconds(220);
			manager.ProgramWrite(controlID, ProgramModeDccDirect, 0, 32, 0);
			Utils::Utils::SleepForMilliseconds(220);

			const CvNumber cvTrig = static_cast<CvNumber>(260 + row * 3);
			const CvNumber cvCond = static_cast<CvNumber>(261 + row * 3);
			const CvNumber cvEvt = static_cast<CvNumber>(262 + row * 3);
			manager.ProgramWrite(controlID, ProgramModeDccDirect, 0, cvTrig, static_cast<CvValue>(trig));
			Utils::Utils::SleepForMilliseconds(220);
			manager.ProgramWrite(controlID, ProgramModeDccDirect, 0, cvCond, static_cast<CvValue>(cond));
			Utils::Utils::SleepForMilliseconds(220);
			manager.ProgramWrite(controlID, ProgramModeDccDirect, 0, cvEvt, static_cast<CvValue>(evt));
			Utils::Utils::SleepForMilliseconds(260);

			CvValue rTrig = 0, rCond = 0, rEvt = 0;
			const bool ok1 = readDccDirect(cvTrig, rTrig);
			const bool ok2 = ok1 && readDccDirect(cvCond, rCond);
			const bool ok3 = ok2 && readDccDirect(cvEvt, rEvt);
			const bool verified = ok3 && (rTrig == trig) && (rCond == cond) && (rEvt == evt);

			client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":true,\"verified\":" + string(verified ? "true" : "false")
				+ ",\"row\":" + to_string(row)
				+ ",\"trigger\":" + to_string(static_cast<unsigned int>(rTrig))
				+ ",\"cond\":" + to_string(static_cast<unsigned int>(rCond))
				+ ",\"event\":" + to_string(static_cast<unsigned int>(rEvt)) + "}"));
			return;
		}
		else if (type == "esu")
		{
			if (row < 0 || row >= 72)
			{
				client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":false,\"error\":\"Invalid ESU row (0..71)\"}"));
				return;
			}
			const CvValue cv32 = static_cast<CvValue>(3 + (row / 16));
			const CvNumber baseCv = static_cast<CvNumber>(257 + (row % 16) * 16);
			manager.ProgramWrite(controlID, ProgramModeDccDirect, 0, 31, 16);
			Utils::Utils::SleepForMilliseconds(220);
			manager.ProgramWrite(controlID, ProgramModeDccDirect, 0, 32, cv32);
			Utils::Utils::SleepForMilliseconds(220);

			struct Field { const char* key; CvNumber offset; };
			const Field fields[] = {
				{"ctrlA", 0}, {"ctrlB", 1}, {"ctrlC", 2},
				{"outK", 10}, {"outL", 11}, {"logicN", 13}, {"soundP", 15}
			};
			bool allVerified = true;
			bool anyWritten = false;
			for (const Field& f : fields)
			{
				const int v = Utils::Utils::GetIntegerMapEntry(arguments, f.key, -1);
				if (v >= 0 && v <= 255)
				{
					anyWritten = true;
					manager.ProgramWrite(controlID, ProgramModeDccDirect, 0, baseCv + f.offset, static_cast<CvValue>(v));
					Utils::Utils::SleepForMilliseconds(220);
					CvValue actual = 0;
					if (!readDccDirect(baseCv + f.offset, actual) || static_cast<int>(actual) != v)
					{
						allVerified = false;
					}
				}
			}
			client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":" + string(anyWritten ? "true" : "false")
				+ ",\"verified\":" + string(anyWritten && allVerified ? "true" : "false")
				+ ",\"row\":" + to_string(row) + "}"));
			return;
		}

		client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":false,\"error\":\"Unknown mapping type\"}"));
	}

	void WebClientLoco::HandleTrackProtocols(const map<string, string>& arguments)
	{
		const int rawMask = Utils::Utils::GetIntegerMapEntry(arguments, "mask", 0x07);
		const uint8_t mask = static_cast<uint8_t>(rawMask & 0x07);
		if (mask == 0)
		{
			client.ReplyHtmlWithHeaderAndParagraph("At least one track protocol must stay enabled");
			return;
		}
		manager.SetTrackProtocols(mask);
		client.ReplyHtmlWithHeaderAndParagraph("Track protocols updated");
	}

	void WebClientLoco::HandleUiLanguage(const map<string, string>& arguments)
	{
		const string raw = Utils::Utils::StringToLower(Utils::Utils::GetStringMapEntry(arguments, "language", "en"));
		Languages::Language lang = Languages::EN;
		if (raw == "de" || raw == "1")
		{
			lang = Languages::DE;
		}
		else if (raw == "es" || raw == "2")
		{
			lang = Languages::ES;
		}
		manager.SettingsSave(lang,
			Logger::Logger::GetLogLevel(),
			manager.GetDefaultClientUrl(),
			manager.GetStartupInitLocos(),
			manager.GetDefaultAccessoryDuration(),
			manager.GetExecuteAccessory(),
			manager.GetAutoAddFeedback(),
			manager.GetStopOnFeedbackInFreeTrack(),
			manager.GetSelectRouteApproach(),
			manager.GetNrOfTracksToReserve());
		client.ReplyHtmlWithHeaderAndParagraph("Language updated");
	}

	void WebClientLoco::HandleLocoDiscover(const map<string, string>& arguments)
	{
		ControlID controlID = Utils::Utils::GetIntegerMapEntry(arguments, "control", ControlIdNone);
		if (controlID == ControlIdNone)
		{
			controlID = manager.GetPossibleControlForLoco();
		}
		const Protocol protocol = ParseProtocolArgument(Utils::Utils::GetStringMapEntry(arguments, "protocol", "dcc"));
		if (controlID == ControlIdNone || protocol == ProtocolNone)
		{
			client.ReplyHtmlWithHeaderAndParagraph("Invalid discover parameters");
			return;
		}
		manager.DiscoverLoco(controlID, protocol);
		client.ReplyHtmlWithHeaderAndParagraph("Discovery started");
	}

	namespace
	{
		struct ActiveClientSelection
		{
			std::chrono::steady_clock::time_point lastSeen;
			std::set<unsigned int> locoIds;
		};

		std::mutex activeClientsMutex;
		std::map<std::string, ActiveClientSelection> activeClients;

		struct CameraConfigEntry
		{
			std::string name;
			std::string url;
			int rot = 0;
		};

		std::mutex cameraConfigMutex;
		bool cameraConfigLoaded = false;
		std::vector<CameraConfigEntry> cameraConfigs;

		std::string GetCameraConfigPath()
		{
			const char* xdg = std::getenv("XDG_CONFIG_HOME");
			if (xdg != nullptr && xdg[0] != '\0')
			{
				return std::string(xdg) + "/railcontrol/camera.conf";
			}
			const char* home = std::getenv("HOME");
			if (home != nullptr && home[0] != '\0')
			{
				return std::string(home) + "/.config/railcontrol/camera.conf";
			}
			return "camera.conf";
		}

		std::string SanitizeCameraName(const std::string& raw, const size_t fallbackIndex);

		struct DetectedUsbCamera
		{
			std::string device;
			std::string name;
			unsigned int index;
		};

		std::vector<DetectedUsbCamera> ScanDetectedUsbCameras()
		{
			std::vector<DetectedUsbCamera> result;
#ifdef __linux__
			DIR* dir = opendir("/sys/class/video4linux");
			if (!dir)
			{
				return result;
			}
			std::vector<std::pair<int, DetectedUsbCamera>> found;
			struct dirent* ent = nullptr;
			while ((ent = readdir(dir)) != nullptr)
			{
				const std::string dname(ent->d_name);
				if (dname.rfind("video", 0) != 0 || dname.size() <= 5)
				{
					continue;
				}
				const int devNum = std::atoi(dname.c_str() + 5);
				const std::string base = "/sys/class/video4linux/" + dname;
				std::ifstream idxFile(base + "/index");
				std::string idxStr;
				if (!idxFile.is_open() || !std::getline(idxFile, idxStr) || idxStr != "0")
				{
					continue;
				}
				char resolved[PATH_MAX];
				const std::string devLink = base + "/device";
				if (realpath(devLink.c_str(), resolved) == nullptr)
				{
					continue;
				}
				const std::string realPath(resolved);
				if (realPath.find("/usb") == std::string::npos)
				{
					continue;
				}
				std::string camName = dname;
				std::ifstream nameFile(base + "/name");
				if (nameFile.is_open())
				{
					std::string rawName;
					if (std::getline(nameFile, rawName) && !rawName.empty())
					{
						const size_t colonPos = rawName.find(": ");
						if (colonPos != std::string::npos && rawName.substr(0, colonPos) == rawName.substr(colonPos + 2))
						{
							rawName = rawName.substr(0, colonPos);
						}
						camName = SanitizeCameraName(rawName, found.size() + 1);
					}
				}
				DetectedUsbCamera cam;
				cam.device = "/dev/" + dname;
				cam.name = camName;
				cam.index = 0;
				found.emplace_back(devNum, cam);
			}
			closedir(dir);
			std::sort(found.begin(), found.end(), [](const std::pair<int, DetectedUsbCamera>& a, const std::pair<int, DetectedUsbCamera>& b) {
				return a.first < b.first;
			});
			for (size_t i = 0; i < found.size(); ++i)
			{
				found[i].second.index = static_cast<unsigned int>(i + 1);
				result.push_back(found[i].second);
			}
#endif
			return result;
		}

		bool IsSafeCameraUrl(const std::string& url)
		{
			if (url.empty() || url.size() > 512)
			{
				return false;
			}
			if (url.find('\r') != std::string::npos || url.find('\n') != std::string::npos || url.find('\t') != std::string::npos)
			{
				return false;
			}
			return url[0] == '/' || url.rfind("http://", 0) == 0 || url.rfind("https://", 0) == 0;
		}

		std::string SanitizeCameraName(const std::string& raw, const size_t fallbackIndex)
		{
			std::string out;
			for (char c : raw)
			{
				if (c == '\r' || c == '\n' || c == '\t') continue;
				out.push_back(c);
				if (out.size() >= 48) break;
			}
			while (!out.empty() && out.front() == ' ') out.erase(out.begin());
			while (!out.empty() && out.back() == ' ') out.pop_back();
			if (out.empty())
			{
				return "Kamera " + std::to_string(fallbackIndex);
			}
			return out;
		}

		void LoadCameraConfigLocked()
		{
			if (cameraConfigLoaded)
			{
				return;
			}
			cameraConfigLoaded = true;
			std::ifstream in(GetCameraConfigPath());
			if (!in.is_open())
			{
				return;
			}
			std::string line;
			std::string legacyUrl;
			int legacyRot = 0;
			while (std::getline(in, line))
			{
				if (line.rfind("cam=", 0) == 0)
				{
					const std::string rest = line.substr(4);
					const size_t t1 = rest.find('\t');
					const size_t t2 = (t1 != std::string::npos) ? rest.find('\t', t1 + 1) : std::string::npos;
					if (t1 != std::string::npos && t2 != std::string::npos)
					{
						const int r = std::atoi(rest.substr(0, t1).c_str());
						const std::string url = rest.substr(t1 + 1, t2 - t1 - 1);
						const std::string name = rest.substr(t2 + 1);
						if (IsSafeCameraUrl(url))
						{
							CameraConfigEntry e;
							e.rot = (r == 90 || r == 180 || r == 270) ? r : 0;
							e.url = url;
							e.name = SanitizeCameraName(name, cameraConfigs.size() + 1);
							cameraConfigs.push_back(e);
						}
					}
				}
				else if (line.rfind("url=", 0) == 0)
				{
					legacyUrl = line.substr(4);
				}
				else if (line.rfind("rot=", 0) == 0)
				{
					const int r = std::atoi(line.substr(4).c_str());
					legacyRot = (r == 90 || r == 180 || r == 270) ? r : 0;
				}
			}
			if (cameraConfigs.empty() && IsSafeCameraUrl(legacyUrl))
			{
				CameraConfigEntry e;
				e.name = "Kamera 1";
				e.url = legacyUrl;
				e.rot = legacyRot;
				cameraConfigs.push_back(e);
			}
		}

		void SaveCameraConfigLocked()
		{
			std::ofstream out(GetCameraConfigPath(), std::ios::trunc);
			if (!out.is_open())
			{
				return;
			}
			for (const auto& cam : cameraConfigs)
			{
				out << "cam=" << cam.rot << "\t" << cam.url << "\t" << cam.name << "\n";
			}
		}

		std::string GetPrimaryLanIp()
		{
#ifdef __linux__
			struct ifaddrs* ifaddr = nullptr;
			if (getifaddrs(&ifaddr) != 0 || ifaddr == nullptr)
			{
				return "";
			}
			std::string bestIp;
			int bestScore = -1;
			for (struct ifaddrs* ifa = ifaddr; ifa != nullptr; ifa = ifa->ifa_next)
			{
				if (ifa->ifa_addr == nullptr || ifa->ifa_addr->sa_family != AF_INET)
				{
					continue;
				}
				if ((ifa->ifa_flags & IFF_UP) == 0 || (ifa->ifa_flags & IFF_LOOPBACK) != 0)
				{
					continue;
				}
				char buf[INET_ADDRSTRLEN] = {0};
				const struct sockaddr_in* sa = reinterpret_cast<const struct sockaddr_in*>(ifa->ifa_addr);
				if (inet_ntop(AF_INET, &(sa->sin_addr), buf, sizeof(buf)) == nullptr)
				{
					continue;
				}
				const std::string ip(buf);
				if (ip.rfind("127.", 0) == 0 || ip.rfind("169.254.", 0) == 0)
				{
					continue;
				}
				const std::string name = ifa->ifa_name ? std::string(ifa->ifa_name) : "";
				const bool isVirtual = (name.rfind("docker", 0) == 0 || name.rfind("br-", 0) == 0
					|| name.rfind("veth", 0) == 0 || name.rfind("virbr", 0) == 0 || name.rfind("tun", 0) == 0);
				const bool isPrivate = (ip.rfind("192.168.", 0) == 0 || ip.rfind("10.", 0) == 0 || ip.rfind("172.", 0) == 0);
				int score = 1;
				if (isPrivate)
				{
					score += 2;
				}
				if (!isVirtual)
				{
					score += 4;
				}
				if (score > bestScore)
				{
					bestScore = score;
					bestIp = ip;
				}
			}
			freeifaddrs(ifaddr);
			return bestIp;
#else
			return "";
#endif
		}
	}

	void WebClientLoco::HandleUiStatus(const map<string, string>& arguments)
	{
		const Languages::Language curLang = Languages::GetDefaultLanguage();
		const char* langCode = (curLang == Languages::DE ? "de" : (curLang == Languages::ES ? "es" : "en"));
		const Manager::TelemetryData telemetry = manager.GetTelemetry();
		const Manager::DiscoveredLocoData discovered = manager.GetDiscoveredLoco();
		const string discoveredProto = (discovered.protocol == ProtocolDCC ? "DCC" : (discovered.protocol == ProtocolMM ? "MM" : (discovered.protocol == ProtocolMFX ? "mfx" : "")));
		const string lanIp = GetPrimaryLanIp();
		std::vector<CameraConfigEntry> curCameras;
		{
			std::lock_guard<std::mutex> lock(cameraConfigMutex);
			LoadCameraConfigLocked();
			curCameras = cameraConfigs;
		}
		std::ostringstream json;
		json.imbue(std::locale::classic());
		json << "{\"booster\":" << (manager.Booster() == BoosterStateGo ? "true" : "false")
			<< ",\"globalMute\":" << (manager.GlobalMute() ? "true" : "false")
			<< ",\"language\":\"" << langCode << "\""
			<< ",\"lanIp\":\"" << EscapeJsonString(lanIp) << "\""
			<< ",\"canPowerOff\":" << (isHostPowerOffAllowed() ? "true" : "false")
			<< ",\"cameras\":[";
		for (size_t i = 0; i < curCameras.size(); ++i)
		{
			if (i > 0) json << ",";
			json << "{\"name\":\"" << EscapeJsonString(curCameras[i].name) << "\""
				<< ",\"url\":\"" << EscapeJsonString(curCameras[i].url) << "\""
				<< ",\"rot\":" << curCameras[i].rot << "}";
		}
		const std::vector<DetectedUsbCamera> detectedCams = ScanDetectedUsbCameras();
		json << "],\"detectedCameras\":[";
		for (size_t i = 0; i < detectedCams.size(); ++i)
		{
			if (i > 0) json << ",";
			const unsigned int camIdx = detectedCams[i].index;
			const std::string suggestedUrl = "/cam" + std::to_string(camIdx) + "/stream";
			json << "{\"device\":\"" << EscapeJsonString(detectedCams[i].device) << "\""
				<< ",\"name\":\"" << EscapeJsonString(detectedCams[i].name) << "\""
				<< ",\"port\":" << (8090 + camIdx)
				<< ",\"suggestedUrl\":\"" << suggestedUrl << "\"}";
		}
		json << "]"
			<< ",\"mfxMasterEnabled\":" << (manager.GetMfxMasterEnabled() ? "true" : "false")
			<< ",\"trackProtocols\":" << static_cast<unsigned int>(manager.GetTrackProtocols())
			<< ",\"telemetry\":{"
			<< "\"hasVoltage\":" << (telemetry.hasVoltage ? "true" : "false")
			<< ",\"voltage\":" << telemetry.voltageV
			<< ",\"hasCurrent\":" << (telemetry.hasCurrent ? "true" : "false")
			<< ",\"current\":" << telemetry.currentA
			<< ",\"hasTemp\":" << (telemetry.hasTemp ? "true" : "false")
			<< ",\"temp\":" << telemetry.tempC
			<< "},\"discovered\":{"
			<< "\"seq\":" << discovered.seq
			<< ",\"protocol\":\"" << discoveredProto << "\""
			<< ",\"address\":" << static_cast<unsigned int>(discovered.address)
			<< "},\"mfxStatus\":{";
		const Hardware::Protocols::DecoderHandlerMfx::MfxLiveStatus mfxStat = Hardware::Protocols::DecoderHandlerMfx::GetMfxLiveStatus();
		json << "\"seq\":" << mfxStat.seq
			<< ",\"active\":" << (mfxStat.active ? "true" : "false")
			<< ",\"progress\":" << mfxStat.progress
			<< ",\"text\":\"" << EscapeJsonString(mfxStat.text) << "\""
			<< "},\"controls\":[";

		const map<ControlID,string> controlNames = manager.ControlListNames(Hardware::CapabilityLoco);
		bool firstControl = true;
		for (const auto& entry : controlNames)
		{
			if (!firstControl)
			{
				json << ",";
			}
			firstControl = false;
			const Hardware::Capabilities caps = manager.GetCapabilities(entry.first);
			const bool capMfxRead = (caps & Hardware::CapabilityProgramMfxRead) != 0;
			const bool capMfxWrite = (caps & Hardware::CapabilityProgramMfxWrite) != 0;
			const bool capDccPomRead = (caps & Hardware::CapabilityProgramDccPomLocoRead) != 0;
			const bool capDccPomWrite = (caps & Hardware::CapabilityProgramDccPomLocoWrite) != 0;
			json << "{\"id\":" << static_cast<unsigned int>(entry.first)
				<< ",\"name\":\"" << EscapeJsonString(entry.second)
				<< "\",\"mfxRead\":" << (capMfxRead ? "true" : "false")
				<< ",\"mfxWrite\":" << (capMfxWrite ? "true" : "false")
				<< ",\"dccPomRead\":" << (capDccPomRead ? "true" : "false")
				<< ",\"dccPomWrite\":" << (capDccPomWrite ? "true" : "false")
				<< ",\"protocols\":[";
			const map<string,Protocol> protocols = manager.LocoProtocolsOfControl(entry.first);
			bool firstProtocol = true;
			for (const auto& proto : protocols)
			{
				if (!firstProtocol)
				{
					json << ",";
				}
				firstProtocol = false;
				json << "{\"id\":" << static_cast<unsigned int>(proto.second)
					<< ",\"name\":\"" << EscapeJsonString(proto.first) << "\"}";
			}
			json << "]}";
		}

		json << "],\"locos\":[";
		auto appendLocoJson = [&](const LocoConfig& loco, const bool isMultipleUnit, bool& firstEntry)
		{
			if (!firstEntry)
			{
				json << ",";
			}
			firstEntry = false;
			const Protocol proto = isMultipleUnit ? ProtocolMultipleUnit : loco.GetProtocol();
			const string protoName = Utils::Utils::ProtocolToString(proto);
			const unsigned int combinedId = isMultipleUnit
				? static_cast<unsigned int>(MultipleUnitIdPrefix | loco.GetLocoID())
				: static_cast<unsigned int>(loco.GetLocoID());
			int onlineState = -1;
			if (!isMultipleUnit)
			{
				if (proto == ProtocolMFX)
				{
					onlineState = Hardware::Protocols::DecoderHandlerMfx::GetMfxOnlineState(loco.GetMfxUid());
				}
				else if (proto == ProtocolDCC || proto == ProtocolDCC14 || proto == ProtocolDCC28 || proto == ProtocolDCC128)
				{
					onlineState = manager.GetRailComOnlineState(loco.GetControlID(), loco.GetAddress());
				}
			}
			json << "{\"id\":" << combinedId
				<< ",\"isMultipleUnit\":" << (isMultipleUnit ? "true" : "false")
				<< ",\"rawId\":" << static_cast<unsigned int>(loco.GetLocoID())
				<< ",\"name\":\"" << EscapeJsonString(loco.GetName()) << "\""
				<< ",\"controlId\":" << static_cast<unsigned int>(loco.GetControlID())
				<< ",\"address\":" << static_cast<unsigned int>(loco.GetAddress())
				<< ",\"protocol\":" << static_cast<unsigned int>(proto)
				<< ",\"protocolName\":\"" << EscapeJsonString(protoName) << "\""
				<< ",\"speed\":" << loco.GetSpeed()
				<< ",\"maxSpeed\":" << loco.GetMaxSpeed()
				<< ",\"travelSpeed\":" << loco.GetTravelSpeed()
				<< ",\"reducedSpeed\":" << loco.GetReducedSpeed()
				<< ",\"creepingSpeed\":" << loco.GetCreepingSpeed()
				<< ",\"orientation\":" << (loco.GetOrientation() == OrientationRight ? 1 : 0)
				<< ",\"propulsion\":" << static_cast<unsigned int>(loco.GetPropulsion())
				<< ",\"mfxOnline\":" << onlineState
				<< ",\"hasImage\":" << (!isMultipleUnit && !loco.GetImage().empty() ? "true" : "false")
				<< ",\"functions\":[";
			const vector<DataModel::LocoFunctionEntry> funcs = loco.GetFunctionStates();
			bool firstFunc = true;
			for (const auto& fn : funcs)
			{
				if (!firstFunc)
				{
					json << ",";
				}
				firstFunc = false;
				json << "{\"nr\":" << static_cast<unsigned int>(fn.nr)
					<< ",\"icon\":" << static_cast<unsigned int>(fn.icon)
					<< ",\"type\":" << static_cast<unsigned int>(fn.type)
					<< ",\"state\":" << (fn.state == DataModel::LocoFunctionStateOn ? "true" : "false");
				if (fn.icon != DataModel::LocoFunctionIconNone && fn.icon != DataModel::LocoFunctionIconDefault)
				{
					const string svg = DataModel::LocoFunctions::GetLocoFunctionIcon(fn.nr, fn.icon);
					if (svg.compare(0, 4, "<svg") == 0)
					{
						json << ",\"svg\":\"" << EscapeJsonString(svg) << "\"";
					}
				}
				json << "}";
			}
			json << "]}";
		};

		const map<string,LocoID> locoIds = manager.LocoIdsByName();
		bool firstLoco = true;
		for (const auto& entry : locoIds)
		{
			const LocoConfig loco = manager.GetLoco(entry.second);
			if (loco.GetLocoID() != entry.second)
			{
				continue;
			}
			appendLocoJson(loco, false, firstLoco);
		}
		const map<string,LocoConfig> muConfigs = manager.MultipleUnitConfigByName();
		for (const auto& entry : muConfigs)
		{
			const LocoConfig& mu = entry.second;
			if (mu.GetLocoID() == MultipleUnitNone)
			{
				continue;
			}
			appendLocoJson(mu, true, firstLoco);
		}

		// Weichen, Signale, Zubehoer & Fahrstrassen fuer das Schaltpult
		json << "],\"switches\":[";
		bool firstSwitch = true;
		for (const auto& entry : manager.SwitchList())
		{
			const DataModel::Switch* sw = entry.second;
			if (!sw) continue;
			if (!firstSwitch) json << ",";
			firstSwitch = false;
			json << "{\"id\":" << static_cast<unsigned int>(sw->GetID())
				<< ",\"name\":\"" << EscapeJsonString(sw->GetName()) << "\""
				<< ",\"address\":" << static_cast<unsigned int>(sw->GetAddress())
				<< ",\"protocolName\":\"" << EscapeJsonString(Utils::Utils::ProtocolToString(sw->GetProtocol())) << "\""
				<< ",\"type\":" << static_cast<unsigned int>(sw->GetAccessoryType())
				<< ",\"state\":" << static_cast<unsigned int>(sw->GetAccessoryState())
				<< "}";
		}

		json << "],\"signals\":[";
		bool firstSignal = true;
		for (const auto& entry : manager.SignalList())
		{
			const DataModel::Signal* sig = entry.second;
			if (!sig) continue;
			if (!firstSignal) json << ",";
			firstSignal = false;
			json << "{\"id\":" << static_cast<unsigned int>(sig->GetID())
				<< ",\"name\":\"" << EscapeJsonString(sig->GetName()) << "\""
				<< ",\"address\":" << static_cast<unsigned int>(sig->GetAddress())
				<< ",\"protocolName\":\"" << EscapeJsonString(Utils::Utils::ProtocolToString(sig->GetProtocol())) << "\""
				<< ",\"type\":" << static_cast<unsigned int>(sig->GetAccessoryType())
				<< ",\"state\":" << static_cast<unsigned int>(sig->GetAccessoryState())
				<< ",\"svg\":\"" << EscapeJsonString(HtmlTagSignal::GetSignalImage(sig->GetAccessoryState(), sig)) << "\""
				<< "}";
		}

		json << "],\"accessories\":[";
		bool firstAcc = true;
		for (const auto& entry : manager.AccessoryList())
		{
			const DataModel::Accessory* acc = entry.second;
			if (!acc) continue;
			if (!firstAcc) json << ",";
			firstAcc = false;
			json << "{\"id\":" << static_cast<unsigned int>(acc->GetID())
				<< ",\"name\":\"" << EscapeJsonString(acc->GetName()) << "\""
				<< ",\"address\":" << static_cast<unsigned int>(acc->GetAddress())
				<< ",\"protocolName\":\"" << EscapeJsonString(Utils::Utils::ProtocolToString(acc->GetProtocol())) << "\""
				<< ",\"type\":" << static_cast<unsigned int>(acc->GetAccessoryType())
				<< ",\"state\":" << static_cast<unsigned int>(acc->GetAccessoryState())
				<< "}";
		}

		json << "],\"routes\":[";
		bool firstRoute = true;
		for (const auto& entry : manager.RouteList())
		{
			const DataModel::Route* rt = entry.second;
			if (!rt) continue;
			if (!firstRoute) json << ",";
			firstRoute = false;
			json << "{\"id\":" << static_cast<unsigned int>(rt->GetID())
				<< ",\"name\":\"" << EscapeJsonString(rt->GetName()) << "\""
				<< ",\"inUse\":" << (rt->IsInUse() ? "true" : "false")
				<< "}";
		}

		string anyAutoLocoName;
		const bool anyAutoMode = manager.IsAnyLocoBaseInAutoMode(anyAutoLocoName);
		json << "],\"anyAutoMode\":" << (anyAutoMode ? "true" : "false") << ",\"tracks\":[";
		bool firstTrack = true;
		for (const auto& entry : manager.TrackListByName())
		{
			const DataModel::Track* tr = entry.second;
			if (!tr) continue;
			if (tr->GetMainID() != TrackNone) continue;
			if (tr->GetName().empty()) continue;
			if (!firstTrack) json << ",";
			firstTrack = false;
			const DataModel::ObjectIdentifier locoIdent = tr->GetLocoBase();
			const bool hasLoco = (locoIdent.GetObjectID() != ObjectNone);
			const string locoName = hasLoco ? manager.GetLocoBaseName(locoIdent) : "";
			const bool locoAuto = hasLoco ? manager.GetLocoBase(locoIdent).IsInUse() : false;
			json << "{\"id\":" << static_cast<unsigned int>(tr->GetID())
				<< ",\"name\":\"" << EscapeJsonString(tr->GetName()) << "\""
				<< ",\"blocked\":" << (tr->GetBlocked() ? "true" : "false")
				<< ",\"inUse\":" << (tr->IsInUse() ? "true" : "false")
				<< ",\"hasLoco\":" << (hasLoco ? "true" : "false")
				<< ",\"locoName\":\"" << EscapeJsonString(locoName) << "\""
				<< ",\"locoAuto\":" << (locoAuto ? "true" : "false")
				<< "}";
		}

		// Multi-Device Presence: aktive Lok-Auswahl anderer Clients (Timeout 20s, sofortiges Loeschen bei leave=1)
		const string clientId = Utils::Utils::GetStringMapEntry(arguments, "client");
		const bool hasLeave = (arguments.find("leave") != arguments.end());
		const bool hasSelected = (arguments.find("selected") != arguments.end());
		const string selectedRaw = Utils::Utils::GetStringMapEntry(arguments, "selected");

		map<unsigned int, unsigned int> remoteCounts;
		{
			std::lock_guard<std::mutex> lock(activeClientsMutex);
			const auto now = std::chrono::steady_clock::now();
			const auto timeout = std::chrono::seconds(20);
			for (auto it = activeClients.begin(); it != activeClients.end(); )
			{
				if ((now - it->second.lastSeen) > timeout)
				{
					it = activeClients.erase(it);
				}
				else
				{
					++it;
				}
			}

			if (!clientId.empty())
			{
				if (hasLeave || (hasSelected && selectedRaw.empty()))
				{
					activeClients.erase(clientId);
				}
				else if (hasSelected)
				{
					std::set<unsigned int> ids;
					std::stringstream ss(selectedRaw);
					string token;
					while (std::getline(ss, token, ','))
					{
						if (token.empty()) continue;
						const int val = std::atoi(token.c_str());
						if (val > 0) ids.insert(static_cast<unsigned int>(val));
					}
					if (ids.empty())
					{
						activeClients.erase(clientId);
					}
					else
					{
						activeClients[clientId] = { now, ids };
					}
				}
			}

			for (const auto& entry : activeClients)
			{
				if (!clientId.empty() && entry.first == clientId) continue;
				for (const unsigned int lid : entry.second.locoIds)
				{
					remoteCounts[lid] += 1;
				}
			}
		}

		json << "],\"remoteLocos\":{";
		bool firstRemote = true;
		for (const auto& rc : remoteCounts)
		{
			if (!firstRemote) json << ",";
			firstRemote = false;
			json << "\"" << rc.first << "\":" << rc.second;
		}
		json << "}}";
		client.ReplyHtmlWithHeader(HtmlTag().AddContent(json.str()));
	}

	void WebClientLoco::HandleCheckLocoAddress(const map<string, string>& arguments)
	{
		const ControlID controlID = Utils::Utils::GetIntegerMapEntry(arguments, "control", ControlIdNone);
		const Protocol protocol = static_cast<Protocol>(Utils::Utils::GetIntegerMapEntry(arguments, "protocol", ProtocolNone));
		const Address address = Utils::Utils::GetIntegerMapEntry(arguments, "address", AddressNone);
		// the edited loco is excluded
		const LocoID locoID = Utils::Utils::GetIntegerMapEntry(arguments, "loco", LocoNone);
		client.ReplyHtmlWithHeader(html.HtmlTagLocoAddressUsed(controlID, protocol, address, locoID));
	}

	void WebClientLoco::HandleLocoBaseSpeed(const map<string, string>& arguments)
	{
		const LocoID locoID = Utils::Utils::GetIntegerMapEntry(arguments, "loco", LocoNone);
		const Speed speed = Utils::Utils::GetIntegerMapEntry(arguments, "speed", MinSpeed);

		const ObjectIdentifier locoBaseIdentifier(WebClientStatic::LocoIdToObjectIdentifier(locoID));

		manager.LocoBaseSpeed(ControlTypeWebServer, locoBaseIdentifier, speed);

		client.ReplyHtmlWithHeaderAndParagraph(Languages::TextLocoSpeedIs, manager.GetLocoBaseName(locoBaseIdentifier), speed);
	}

	void WebClientLoco::HandleLocoBaseOrientation(const map<string, string>& arguments)
	{
		const LocoID locoID = Utils::Utils::GetIntegerMapEntry(arguments, "loco", LocoNone);
		const Orientation orientation = (Utils::Utils::GetBoolMapEntry(arguments, "on") ? OrientationRight : OrientationLeft);

		const ObjectIdentifier locoBaseIdentifier(WebClientStatic::LocoIdToObjectIdentifier(locoID));

		manager.LocoBaseOrientation(ControlTypeWebServer, locoBaseIdentifier, orientation);

		client.ReplyHtmlWithHeaderAndParagraph(orientation == OrientationLeft ? Languages::TextLocoDirectionOfTravelIsLeft : Languages::TextLocoDirectionOfTravelIsRight, manager.GetLocoBaseName(locoBaseIdentifier));
	}

	void WebClientLoco::HandleLocoFunction(const map<string, string>& arguments)
	{
		const LocoID locoID = Utils::Utils::GetIntegerMapEntry(arguments, "loco", LocoNone);
		const DataModel::LocoFunctionIcon function = static_cast<LocoFunctionIcon>(Utils::Utils::GetIntegerMapEntry(arguments, "function", 0));
		const DataModel::LocoFunctionState state = static_cast<DataModel::LocoFunctionState>(Utils::Utils::GetBoolMapEntry(arguments, "on"));

		const ObjectIdentifier locoBaseIdentifier(WebClientStatic::LocoIdToObjectIdentifier(locoID));

		manager.LocoBaseFunctionState(ControlTypeWebServer, locoBaseIdentifier, function, state);

		client.ReplyHtmlWithHeaderAndParagraph(state ? Languages::TextLocoFunctionIsOn : Languages::TextLocoFunctionIsOff, manager.GetLocoBaseName(locoBaseIdentifier), function);
	}

	void WebClientLoco::HandleLocoRelease(const map<string, string>& arguments)
	{
		bool ret = false;
		const LocoID locoID = Utils::Utils::GetIntegerMapEntry(arguments, "loco", LocoNone);
		if (locoID != LocoNone)
		{
			ret = manager.LocoRelease(locoID);
		}
		else
		{
			TrackID trackID = static_cast<TrackID>(Utils::Utils::GetIntegerMapEntry(arguments, "track", TrackNone));
			ret = manager.LocoBaseReleaseOnTrack(trackID);
		}
		client.ReplyHtmlWithHeaderAndParagraph(ret ? "Loco released" : "Loco not released");
	}

	void WebClientLoco::HandleLocoAddTimeTable(const map<string, string>& arguments)
	{
		const TrackID trackID = Utils::Utils::GetIntegerMapEntry(arguments, "track", TrackNone);
		const ObjectIdentifier locoBaseIdentifier = manager.GetLocoBaseIdentifierOfTrack(trackID);
		const RouteID routeID = static_cast<RouteID>(Utils::Utils::GetIntegerMapEntry(arguments, "route"));
		const bool automode = Utils::Utils::GetStringMapEntry(arguments, "followup", "manual").compare("automode") == 0;
		bool ret = manager.LocoBaseAddTimeTable(locoBaseIdentifier, routeID, automode);
		manager.TrackStartLocoBase(trackID);
		client.ReplyHtmlWithHeaderAndParagraph(ret ? "Route added" : "Route not added");
	}

	void WebClientLoco::HandleLocoEdit(const map<string, string>& arguments)
	{
		HtmlTag content;
		const LocoID locoID = Utils::Utils::GetIntegerMapEntry(arguments, "loco", LocoNone);
		ControlID controlID = Utils::Utils::GetIntegerMapEntry(arguments, "control", ControlNone);
		if (controlID == ControlNone)
		{
			controlID = manager.GetPossibleControlForLoco();
		}
		string matchKey = Utils::Utils::GetStringMapEntry(arguments, "matchkey");
		Protocol protocol = ProtocolNone;
		Address address = AddressDefault;
		Address serverAddress = AddressNone;
		string name = Languages::GetText(Languages::TextNew);
		bool pushpull = false;
		Length length = 0;
		Speed maxSpeed = MaxSpeed;
		Speed travelSpeed = DefaultTravelSpeed;
		Speed reducedSpeed = DefaultReducedSpeed;
		Speed creepingSpeed = DefaultCreepingSpeed;
		Propulsion propulsion = PropulsionOther;
		TrainType trainType = TrainTypeOther;
		bool hasImage = false;
		LocoFunctionEntry locoFunctions[NumberOfLocoFunctions];

		if (locoID != LocoNone)
		{
			// existing loco
			const LocoConfig loco = manager.GetLoco(locoID);
			if (loco.GetLocoID() == locoID)
			{
				controlID = loco.GetControlID();
				matchKey = loco.GetMatchKey();
				protocol = loco.GetProtocol();
				address = loco.GetAddress();
				serverAddress = loco.GetServerAddress();
				name = loco.GetName();
				pushpull = loco.GetPushpull();
				length = loco.GetLength();
				maxSpeed = loco.GetMaxSpeed();
				travelSpeed = loco.GetTravelSpeed();
				reducedSpeed = loco.GetReducedSpeed();
				creepingSpeed = loco.GetCreepingSpeed();
				propulsion = loco.GetPropulsion();
				trainType = loco.GetTrainType();
				hasImage = !loco.GetImage().empty();
				loco.GetFunctionStates(locoFunctions);
			}
		}
		else if (controlID != ControlNone)
		{
			// loco from hardware database
			DataModel::LocoConfig loco = manager.GetLocoOfConfigByMatchKey(controlID, matchKey);

			if ((loco.GetControlID() == controlID) && (loco.GetMatchKey() == matchKey))
			{
				protocol = loco.GetProtocol();
				address = loco.GetAddress();
				name = loco.GetName();
				loco.GetFunctionStates(locoFunctions);
			}
		}
		// else new loco

		content.AddChildTag(HtmlTag("h1").AddContent(name).AddId("popup_title"));
		HtmlTag tabMenu("div");
		tabMenu.AddChildTag(WebClientStatic::HtmlTagTabMenuItem("basic", Languages::TextBasic, true));
		tabMenu.AddChildTag(WebClientStatic::HtmlTagTabMenuItem("functions", Languages::TextFunctions));
		tabMenu.AddChildTag(WebClientStatic::HtmlTagTabMenuItem("automode", Languages::TextAutomode));
		content.AddChildTag(tabMenu);

		HtmlTag formContent("form");
		formContent.AddId("editform");
		formContent.AddAttribute("enctype", "multipart/form-data");
		formContent.AddChildTag(HtmlTagInputHidden("cmd", "locosave"));
		formContent.AddChildTag(HtmlTagInputHidden("loco", to_string(locoID)));

		HtmlTag basicContent("div");
		basicContent.AddId("tab_basic");
		basicContent.AddClass("tab_content");
		basicContent.AddChildTag(HtmlTagInputTextWithLabel("name", Languages::TextName, name).AddAttribute("onkeyup", "updateName();"));
		basicContent.AddChildTag(html.HtmlTagControlLoco(controlID, locoID));
		basicContent.AddChildTag(HtmlTag("div").AddId("select_protocol").AddChildTag(html.HtmlTagMatchKeyProtocolLoco(controlID, matchKey, protocol)));
		HtmlTagInputIntegerWithLabel addressTag("address", Languages::TextAddress, address, 1, 9999);
		addressTag.AddAttribute("onchange", "checkLocoAddress();");
		addressTag.AddAttribute("onkeyup", "checkLocoAddress();");
		basicContent.AddChildTag(addressTag);
		basicContent.AddChildTag(HtmlTag("div").AddId("address_used").AddChildTag(html.HtmlTagLocoAddressUsed(controlID, protocol, address, locoID)));
		if (manager.IsServerEnabled())
		{
			basicContent.AddChildTag(HtmlTagInputIntegerWithLabel("serveraddress", Languages::TextServerAddress, serverAddress, 0, 9999));
		}
		basicContent.AddChildTag(HtmlTagInputIntegerWithLabel("length", Languages::TextTrainLength, length, 0, 99999));
		basicContent.AddChildTag(WebClientStatic::HtmlTagSelectPropulsion(propulsion));
		basicContent.AddChildTag(WebClientStatic::HtmlTagSelectTrainType(trainType));
		basicContent.AddChildTag(HtmlTagInputImageWithLabel("image", Languages::TextImage));
		if (hasImage)
		{
			basicContent.AddChildTag(HtmlTagImage("/images/locos/" + to_string(locoID) + "/", name));
		}
		formContent.AddChildTag(basicContent);

		formContent.AddChildTag(WebClientStatic::HtmlTagTabFunctions(locoFunctions));

		formContent.AddChildTag(WebClientStatic::HtmlTagTabAutomode(pushpull, maxSpeed, travelSpeed, reducedSpeed, creepingSpeed));

		content.AddChildTag(HtmlTag("div").AddClass("popup_content").AddChildTag(formContent));
		content.AddChildTag(HtmlTagButtonCancel());
		content.AddChildTag(HtmlTagButtonOK());
		client.ReplyHtmlWithHeader(content);
	}

	string WebClientLoco::ReformatLocoImage(const string& image,
		const unsigned int width,
		const unsigned int height,
		bool& success)
	{
		success = true;
		if (image.empty())
		{
			return image;
		}

		success = false;
		char inputTemplate[] = "/tmp/railcontrol-loco-image-in-XXXXXX";
		char outputTemplate[] = "/tmp/railcontrol-loco-image-out-XXXXXX";
		const int inputFile = mkstemp(inputTemplate);
		const int outputFile = mkstemp(outputTemplate);
		if ((inputFile < 0) || (outputFile < 0))
		{
			if (inputFile >= 0)
			{
				close(inputFile);
				remove(inputTemplate);
			}
			if (outputFile >= 0)
			{
				close(outputFile);
				remove(outputTemplate);
			}
			return image;
		}

		close(inputFile);
		close(outputFile);
		{
			std::ofstream input(inputTemplate, std::ios::binary);
			if (!input.is_open())
			{
				remove(inputTemplate);
				remove(outputTemplate);
				return image;
			}
			input.write(image.data(), image.size());
		}

		const string imageSize = to_string(width) + "x" + to_string(height);
		const string commandArguments = " \"" + string(inputTemplate) + "\" -auto-orient -resize \"" + to_string(width) + "x>\" -gravity center -crop " + imageSize + "+0+0 +repage \"png:" + string(outputTemplate) + "\"";
		int ret = system(("magick" + commandArguments).c_str());
		if (ret != 0)
		{
			ret = system(("convert" + commandArguments).c_str());
		}

		string reformattedImage;
		if (ret == 0)
		{
			std::ifstream output(outputTemplate, std::ios::binary);
			if (output.is_open())
			{
				std::ostringstream buffer;
				buffer << output.rdbuf();
				reformattedImage = buffer.str();
			}
		}

		remove(inputTemplate);
		remove(outputTemplate);
		if (reformattedImage.empty())
		{
			return image;
		}

		success = true;
		return reformattedImage;
	}

	void WebClientLoco::HandleLocoSave(const map<string, string>& arguments, const string& postFile)
	{
		const LocoID locoId = Utils::Utils::GetIntegerMapEntry(arguments, "loco", LocoNone);
		const string name = Utils::Utils::GetStringMapEntry(arguments, "name", Languages::GetText(Languages::TextLoco));
		const ControlID controlId = Utils::Utils::GetIntegerMapEntry(arguments, "control", ControlIdNone);
		const string matchKey = Utils::Utils::GetStringMapEntry(arguments, "matchkey");
		const Protocol protocol = static_cast<Protocol>(Utils::Utils::GetIntegerMapEntry(arguments, "protocol", ProtocolNone));
		const Address address = Utils::Utils::GetIntegerMapEntry(arguments, "address", AddressDefault);
		const Address serverAddress = Utils::Utils::GetIntegerMapEntry(arguments, "serveraddress", AddressNone);
		const Length length = Utils::Utils::GetIntegerMapEntry(arguments, "length", 0);
		const bool pushpull = Utils::Utils::GetBoolMapEntry(arguments, "pushpull", false);
		const Speed maxSpeed = Utils::Utils::GetIntegerMapEntry(arguments, "maxspeed", MaxSpeed);
		Speed travelSpeed = Utils::Utils::GetIntegerMapEntry(arguments, "travelspeed", DefaultTravelSpeed);
		if (travelSpeed > maxSpeed)
		{
			travelSpeed = maxSpeed;
		}
		Speed reducedSpeed = Utils::Utils::GetIntegerMapEntry(arguments, "reducedspeed", DefaultReducedSpeed);
		if (reducedSpeed > travelSpeed)
		{
			reducedSpeed = travelSpeed;
		}
		Speed creepingSpeed = Utils::Utils::GetIntegerMapEntry(arguments, "creepingspeed", DefaultCreepingSpeed);
		if (creepingSpeed > reducedSpeed)
		{
			creepingSpeed = reducedSpeed;
		}
		const Propulsion propulsion = static_cast<Propulsion>(Utils::Utils::GetIntegerMapEntry(arguments, "propulsion", PropulsionOther));
		const TrainType type = static_cast<TrainType>(Utils::Utils::GetIntegerMapEntry(arguments, "type", TrainTypeOther));

		vector<DataModel::LocoFunctionEntry> locoFunctions;
		DataModel::LocoFunctionEntry locoFunctionEntry;
		for (DataModel::LocoFunctionNr nr = 0; nr < NumberOfLocoFunctions; ++nr)
		{
			string nrString = "f" + to_string(nr) + "_";
			locoFunctionEntry.nr = nr;
			locoFunctionEntry.type = static_cast<DataModel::LocoFunctionType>(Utils::Utils::GetIntegerMapEntry(arguments, nrString + "type", DataModel::LocoFunctionTypeNone));
			if (locoFunctionEntry.type == DataModel::LocoFunctionTypeNone)
			{
				continue;
			}
			locoFunctionEntry.icon = static_cast<DataModel::LocoFunctionIcon>(Utils::Utils::GetIntegerMapEntry(arguments, nrString + "icon", DataModel::LocoFunctionIconNone));
			if (locoFunctionEntry.type == DataModel::LocoFunctionTypeTimer)
			{
				locoFunctionEntry.timer = Utils::Utils::GetIntegerMapEntry(arguments, nrString + "timer", 1);
				if (locoFunctionEntry.timer == 0)
				{
					locoFunctionEntry.timer = 1;
				}
			}
			else
			{
				locoFunctionEntry.timer = 0;
			}
			locoFunctions.push_back(locoFunctionEntry);
		}

		string result;
		bool imageSuccess = true;
		bool cs2ImageSuccess = true;
		const string image = ReformatLocoImage(postFile, 235, 100, imageSuccess);
		const string cs2image = ReformatLocoImage(postFile, 128, 48, cs2ImageSuccess);
		const bool imageScaled = (imageSuccess && cs2ImageSuccess);

		DataModel::LocoConfig locoConfig(LocoTypeLoco);
		locoConfig.SetLocoID(locoId);
		locoConfig.SetName(name);
		locoConfig.SetControlID(controlId);
		locoConfig.SetMatchKey(matchKey);
		locoConfig.SetProtocol(protocol);
		locoConfig.SetAddress(address);
		locoConfig.SetServerAddress(serverAddress);
		locoConfig.SetLength(length);
		locoConfig.SetPushpull(pushpull);
		locoConfig.SetMaxSpeed(maxSpeed);
		locoConfig.SetTravelSpeed(travelSpeed);
		locoConfig.SetReducedSpeed(reducedSpeed);
		locoConfig.SetCreepingSpeed(creepingSpeed);
		locoConfig.SetPropulsion(propulsion);
		locoConfig.SetTrainType(type);
		locoConfig.SetImage(image);
		locoConfig.SetCs2Image(cs2image);
		locoConfig.SetFunctionStates(locoFunctions);
		if (!manager.LocoSave(locoConfig, result))
		{
			client.ReplyResponse(WebClientReply::ResponseError, result);
			return;
		}

		if (!imageScaled)
		{
			logger->Warning(Languages::TextLocoSavedImageNotScaled, name);
			client.ReplyResponse(WebClientReply::ResponseWarning, Languages::TextLocoSavedImageNotScaled, name);
			return;
		}

		client.ReplyResponse(WebClientReply::ResponseInfo, Languages::TextLocoSaved, name);
	}

	void WebClientLoco::HandleLocoList()
	{
		HtmlTag content;
		content.AddChildTag(HtmlTag("h1").AddContent(Languages::TextLocos));
		HtmlTag table("table");
		const map<string,LocoConfig> locoList = manager.LocoConfigsByName();
		for (const std::pair<const string,LocoConfig>& loco : locoList)
		{
			const LocoConfig& locoConfig = loco.second;
			HtmlTag row("tr");
			row.AddChildTag(HtmlTag("td").AddContent(loco.first));
			row.AddChildTag(HtmlTag("td").AddContent(WebClientHtml::ProtocolName(locoConfig.GetProtocol())));
			row.AddChildTag(HtmlTag("td").AddContent(to_string(locoConfig.GetAddress())));
			const LocoID locoId = locoConfig.GetLocoID();
			const string& locoIdString = to_string(locoId);
			map<string,string> locoArgument;
			locoArgument["loco"] = locoIdString;
			if (locoId == LocoNone)
			{
				locoArgument["control"] = to_string(locoConfig.GetControlID());
				locoArgument["matchkey"] = Utils::Utils::UrlEncode(locoConfig.GetMatchKey());
				row.AddChildTag(HtmlTag("td").AddChildTag(HtmlTagButtonPopupWide(Languages::TextImport, "locoedit_0", locoArgument, "locolist")));
				row.AddChildTag(HtmlTag("td").AddChildTag(HtmlTagButtonPopupWide(Languages::TextDelete, "lococachedelete_0", locoArgument, "locolist")));
				row.AddChildTag(HtmlTag("td").AddContent("&nbsp;"));
			}
			else
			{
				row.AddChildTag(HtmlTag("td").AddChildTag(HtmlTagButtonPopupWide(Languages::TextEdit, "locoedit_" + locoIdString, locoArgument, "locolist")));
				row.AddChildTag(HtmlTag("td").AddChildTag(HtmlTagButtonPopupWide(Languages::TextDelete, "locoaskdelete_" + locoIdString, locoArgument)));
				if (loco.second.IsInUse())
				{
					row.AddChildTag(HtmlTag("td").AddChildTag(HtmlTagButtonCommandWide(Languages::TextRelease, "locorelease_" + locoIdString, locoArgument, "hideElement('b_locorelease_" + locoIdString + "');")));
				}
				else
				{
					row.AddChildTag(HtmlTag("td").AddContent("&nbsp;"));
				}
			}
			table.AddChildTag(row);
		}
		content.AddChildTag(HtmlTag("div").AddClass("popup_content").AddChildTag(table));
		content.AddChildTag(HtmlTagButtonCancel());
		content.AddChildTag(HtmlTagButtonPopupWide(Languages::TextNew, "locoedit_0", "locolist"));
		client.ReplyHtmlWithHeader(content);
	}

	void WebClientLoco::HandleLocoAskDelete(const map<string, string>& arguments)
	{
		LocoID locoID = Utils::Utils::GetIntegerMapEntry(arguments, "loco", LocoNone);

		if (locoID == LocoNone)
		{
			client.ReplyHtmlWithHeaderAndParagraph(Languages::TextLocoDoesNotExist);
			return;
		}

		const LocoConfig loco = manager.GetLoco(locoID);
		if (loco.GetLocoID() != locoID)
		{
			client.ReplyHtmlWithHeaderAndParagraph(Languages::TextLocoDoesNotExist);
			return;
		}

		HtmlTag content;
		const string& locoName = loco.GetName();
		content.AddContent(HtmlTag("h1").AddContent(Languages::TextDeleteLoco));
		content.AddContent(HtmlTag("p").AddContent(Languages::TextAreYouSureToDelete, locoName));
		content.AddContent(HtmlTag("form").AddId("editform")
			.AddContent(HtmlTagInputHidden("cmd", "locodelete"))
			.AddContent(HtmlTagInputHidden("loco", to_string(locoID))
			));
		content.AddContent(HtmlTagButtonCancel());
		content.AddContent(HtmlTagButtonOK());
		client.ReplyHtmlWithHeader(content);
	}

	void WebClientLoco::HandleLocoDelete(const map<string, string>& arguments)
	{
		LocoID locoID = Utils::Utils::GetIntegerMapEntry(arguments, "loco", LocoNone);
		const LocoConfig loco = manager.GetLoco(locoID);
		if (loco.GetLocoID() != locoID)
		{
			client.ReplyResponse(WebClientReply::ResponseError, Languages::TextLocoDoesNotExist);
			return;
		}

		const string& name = loco.GetName();
		string result;
		if (!manager.LocoDelete(locoID, result))
		{
			client.ReplyResponse(WebClientReply::ResponseError, result);
			return;
		}

		client.ReplyResponse(WebClientReply::ResponseInfo, Languages::TextLocoDeleted, name);
	}

	void WebClientLoco::HandleLocoCacheDelete(const map<string, string>& arguments)
	{
		const ControlID controlId = Utils::Utils::GetIntegerMapEntry(arguments, "control", ControlIdNone);
		const string matchKey = Utils::Utils::GetStringMapEntry(arguments, "matchkey");
		manager.LocoCacheDelete(controlId, matchKey);
		HandleLocoList();
	}

	void WebClientLoco::HandleCameraSettings(const map<string, string>& arguments)
	{
		const string action = Utils::Utils::GetStringMapEntry(arguments, "action", "add");
		std::lock_guard<std::mutex> lock(cameraConfigMutex);
		LoadCameraConfigLocked();
		if (action == "clear")
		{
			cameraConfigs.clear();
		}
		else if (action == "delete")
		{
			const int idx = Utils::Utils::GetIntegerMapEntry(arguments, "index", -1);
			if (idx >= 0 && static_cast<size_t>(idx) < cameraConfigs.size())
			{
				cameraConfigs.erase(cameraConfigs.begin() + idx);
			}
		}
		else if (action == "rotate")
		{
			const int idx = Utils::Utils::GetIntegerMapEntry(arguments, "index", -1);
			const int r = Utils::Utils::GetIntegerMapEntry(arguments, "rot", 0);
			if (idx >= 0 && static_cast<size_t>(idx) < cameraConfigs.size())
			{
				cameraConfigs[static_cast<size_t>(idx)].rot = (r == 90 || r == 180 || r == 270) ? r : 0;
			}
		}
		else
		{
			std::string url = Utils::Utils::GetStringMapEntry(arguments, "url");
			while (!url.empty() && (url.front() == ' ' || url.front() == '\t')) url.erase(url.begin());
			while (!url.empty() && (url.back() == ' ' || url.back() == '\t')) url.pop_back();
			if (IsSafeCameraUrl(url) && cameraConfigs.size() < 12)
			{
				const int r = Utils::Utils::GetIntegerMapEntry(arguments, "rot", 0);
				CameraConfigEntry entry;
				entry.url = url;
				entry.rot = (r == 90 || r == 180 || r == 270) ? r : 0;
				entry.name = SanitizeCameraName(Utils::Utils::GetStringMapEntry(arguments, "name"), cameraConfigs.size() + 1);
				cameraConfigs.push_back(entry);
			}
		}
		SaveCameraConfigLocked();
		client.ReplyHtmlWithHeaderAndParagraph("OK");
	}

	void WebClientLoco::HandleLocoSelector(const map<string,string>& arguments)
	{
		const unsigned int selector = Utils::Utils::GetIntegerMapEntry(arguments, "selector", 1);
		const LocoID locoID = Utils::Utils::GetIntegerMapEntry(arguments, "loco");
		client.ReplyHtmlWithHeader(html.HtmlTagLocoSelector(to_string(selector), locoID));
	}

	void WebClientLoco::HandleLoco(const map<string, string>& arguments)
	{
		const LocoID locoBaseID = Utils::Utils::GetIntegerMapEntry(arguments, "loco", LocoNone);
		const ObjectIdentifier locoBaseIdentifier(WebClientStatic::LocoIdToObjectIdentifier(locoBaseID));
		if (!locoBaseIdentifier.IsSet())
		{
			client.ReplyHtmlWithHeaderAndParagraph(Languages::TextPleaseSelectLoco);
			return;
		}
		const ObjectType objectType = locoBaseIdentifier.GetObjectType();
		const ObjectID objectID = locoBaseIdentifier.GetObjectID();
		const LocoConfig locoConfig = (objectType == ObjectTypeLoco ? manager.GetLoco(objectID) : manager.GetMultipleUnit(objectID));
		if (locoConfig.GetLocoID() != objectID)
		{
			client.ReplyHtmlWithHeaderAndParagraph(Languages::TextLocoDoesNotExist);
			return;
		}
		HtmlTag container("div");
		container.AddAttribute("class", "inner_loco");
		container.AddChildTag(HtmlTag("p").AddId("loconame").AddContent(locoConfig.GetName()));
		if (!locoConfig.GetImage().empty())
		{
			container.AddChildTag(HtmlTagImage("/images/locos/" + to_string(objectID) + "/", locoConfig.GetName()));
		}
		unsigned int speed = locoConfig.GetSpeed();
		map<string, string> buttonArguments;
		buttonArguments["loco"] = to_string(locoBaseID);

		string id = "locospeed_" + to_string(locoBaseID);
		container.AddChildTag(HtmlTagInputSliderLocoSpeed(id, MinSpeed, locoConfig.GetMaxSpeed(), speed, locoBaseID));
		buttonArguments["speed"] = to_string(MinSpeed);
		container.AddChildTag(HtmlTagButtonCommand("0", id + "_0", buttonArguments));
		buttonArguments["speed"] = to_string(locoConfig.GetCreepingSpeed());
		container.AddChildTag(HtmlTagButtonCommand("I", id + "_1", buttonArguments));
		buttonArguments["speed"] = to_string(locoConfig.GetReducedSpeed());
		container.AddChildTag(HtmlTagButtonCommand("II", id + "_2", buttonArguments));
		buttonArguments["speed"] = to_string(locoConfig.GetTravelSpeed());
		container.AddChildTag(HtmlTagButtonCommand("III", id + "_3", buttonArguments));
		buttonArguments["speed"] = to_string(locoConfig.GetMaxSpeed());
		container.AddChildTag(HtmlTagButtonCommand("IV", id + "_4", buttonArguments));
		buttonArguments.erase("speed");

		if (locoBaseIdentifier.GetObjectType() == ObjectTypeMultipleUnit)
		{
			id = "multipleunitedit_" + to_string(locoBaseIdentifier.GetObjectID());
			buttonArguments["multipleunit"] = to_string(locoBaseIdentifier.GetObjectID());
		}
		else
		{
			id = "locoedit_" + to_string(locoBaseID);
		}
		container.AddChildTag(HtmlTagButtonPopup("<svg width=\"36\" height=\"36\"><circle r=\"7\" cx=\"14\" cy=\"14\" fill=\"black\" /><line x1=\"14\" y1=\"5\" x2=\"14\" y2=\"23\" stroke-width=\"2\" stroke=\"black\" /><line x1=\"9.5\" y1=\"6.2\" x2=\"18.5\" y2=\"21.8\" stroke-width=\"2\" stroke=\"black\" /><line x1=\"6.2\" y1=\"9.5\" x2=\"21.8\" y2=\"18.5\" stroke-width=\"2\" stroke=\"black\" /><line y1=\"14\" x1=\"5\" y2=\"14\" x2=\"23\" stroke-width=\"2\" stroke=\"black\" /><line x1=\"9.5\" y1=\"21.8\" x2=\"18.5\" y2=\"6.2\" stroke-width=\"2\" stroke=\"black\" /><line x1=\"6.2\" y1=\"18.5\" x2=\"21.8\" y2=\"9.5\" stroke-width=\"2\" stroke=\"black\" /><circle r=\"5\" cx=\"14\" cy=\"14\" fill=\"lightgray\" /><circle r=\"4\" cx=\"24\" cy=\"24\" fill=\"black\" /><line x1=\"18\" y1=\"24\" x2=\"30\" y2=\"24\" stroke-width=\"2\" stroke=\"black\" /><line x1=\"28.2\" y1=\"28.2\" x2=\"19.8\" y2=\"19.8\" stroke-width=\"2\" stroke=\"black\" /><line x1=\"24\" y1=\"18\" x2=\"24\" y2=\"30\" stroke-width=\"2\" stroke=\"black\" /><line x1=\"19.8\" y1=\"28.2\" x2=\"28.2\" y2=\"19.8\" stroke-width=\"2\" stroke=\"black\" /><circle r=\"2\" cx=\"24\" cy=\"24\" fill=\"lightgray\" /></svg>", id, buttonArguments));
		if (locoBaseIdentifier.GetObjectType() == ObjectTypeMultipleUnit)
		{
			buttonArguments.erase("multipleunit");
		}

		id = "locoorientation_" + to_string(locoBaseID);
		container.AddChildTag(HtmlTagButtonCommandToggle("<svg width=\"36\" height=\"36\">"
			"<polyline points=\"5,15 31,15 31,23 5,23\" stroke=\"black\" stroke-width=\"0\" fill=\"black\" />"
			"<polyline points=\"16,8 0,19 16,30\" stroke=\"black\" stroke-width=\"0\" fill=\"black\" class=\"orientation_left\" />"
			"<polyline points=\"20,8 36,19 20,30\" stroke=\"black\" stroke-width=\"0\" fill=\"black\" class=\"orientation_right\" />"
			"</svg>", id, locoConfig.GetOrientation(), buttonArguments).AddClass("button_orientation"));

		id = "locofunction_" + to_string(locoBaseID);
		std::vector<DataModel::LocoFunctionEntry> functions = locoConfig.GetFunctionStates();
		for (DataModel::LocoFunctionEntry& function : functions)
		{
			string nrText(to_string(function.nr));
			buttonArguments["function"] = nrText;
			switch(function.type)
			{
				case DataModel::LocoFunctionTypeMoment:
					container.AddChildTag(HtmlTagButtonCommandPressRelease(DataModel::LocoFunctions::GetLocoFunctionIcon(function.nr, function.icon), id + "_" + nrText, buttonArguments));
					break;

				default:
					container.AddChildTag(HtmlTagButtonCommandToggle(DataModel::LocoFunctions::GetLocoFunctionIcon(function.nr, function.icon), id + "_" + nrText, function.state, buttonArguments));
					break;
			}
		}
		buttonArguments.erase("function");
		container.AddChildTag(HtmlTagInputHidden("loco", to_string(locoBaseID)).AddId("loco"));
		client.ReplyHtmlWithHeader(container);
	}
}} // namespace Server::Web

