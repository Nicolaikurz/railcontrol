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

#pragma once

#include <string>
#include <vector>

#include "DataModel/LocoFunctions.h"
#include "DataTypes.h"

// mfx decoder specification:   https://www.skrauss.de/modellbahn/Schienenformat.pdf

namespace Hardware { namespace Protocols
{
	// Block 04, CA type 10 (chapter 6.4.4): function symbol of an entry of the function mapping table.
	// Entries are ordered from F0 on (chapter 6.3.1).
	// Version 1: groups of CA types 10, 12, 13: F0-F15, then function when stopped (FS),
	//            function when moving (FF), sensor inputs.
	// Version 2: one CA type 10 per function: F0-F31.
	class DecoderDataMfxFunctionMapping
	{
		public:
			DataModel::LocoFunctionType type = DataModel::LocoFunctionTypeNone; // from bit M
			DataModel::LocoFunctionIcon icon = DataModel::LocoFunctionIconNone;  // from S1 S2
			CvValue group = 0;   // G: function group
			CvValue symbol1 = 0; // S1: function symbol part 1
			CvValue symbol2 = 0; // S2: function symbol part 2
			CvNumber symbolCv = 0;  // CA 0x10 CV number
			CvNumber forwardCv = 0; // CA 0x12 CV number (if present, e.g. block version 1)
			CvValue fwdByte1 = 0;
			CvValue fwdByte2 = 0;
			CvValue fwdByte3 = 0;
			CvNumber reverseCv = 0; // CA 0x13 CV number (if present, e.g. block version 1)
			CvValue revByte1 = 0;
			CvValue revByte2 = 0;
			CvValue revByte3 = 0;
	};

	// Block 06, CA type 10: physical/hardware output configuration (LV, LH, AUX1..AUXn)
	class DecoderDataMfxHardwareOutput
	{
		public:
			CvNumber cv = 0;          // CA 0x10 CV number
			CvValue eventId = 0;      // Block 0x06 v3: event ID (80=LV, 81=LH, 82=AUX1..)
			CvIndex modeIdx = 1;      // v2: idx 1, v3: idx 3
			CvIndex intensityIdx = 2; // v2: idx 2, v3: idx 4
			CvIndex periodIdx = 3;    // v2: idx 3, v3: idx 5
			CvValue mode = 0;         // output mode / effect
			CvValue intensity = 0;    // brightness / dimmer (0..255)
			CvValue period = 0;       // period / blink / telex time (0..255)
	};

	// Block 04, CA type 22 (34) in config level 4: mSD3/mLD3 80-row function mapping table
	// Each CA 0x22 holds 16 rows x 3 bytes (trigger, condition, event) at indices 1..48.
	class DecoderDataMfxMsd3Rule
	{
		public:
			uint16_t row = 0;      // 0..79
			CvNumber cv = 0;       // e.g. 97..101
			CvIndex baseIndex = 1; // 1, 4, 7, ..., 46
			CvValue trigger = 255; // 0..31 = F0..F31, 255 = unused
			CvValue condition = 0; // 0=always, 16=fwd, 32=rev, ...
			CvValue event = 255;   // 80..87=LV/LH/AUX1..6, 112..121=logic, 176..204=sound, 255=none
	};

	// Block 06 v3, CA type 12 (18): individual sound slot volume
	class DecoderDataMfxSoundSlot
	{
		public:
			CvNumber cv = 0;
			CvValue eventId = 0;  // idx 1: e.g. 176..204
			CvValue slotType = 0; // idx 2
			CvValue volume = 0;   // idx 3: 0..255
	};

	class DecoderDataMfx
	{
		public:
			Address sid = 0;
			MfxUid uid = 0;
			bool forceSave = false;
			CvValue blockType = 0x01; // Initial block description CA type.
			CvNumber blockStart = 0;
			CvValue blockVersion = 0; // VV: version of the block structure (chapter 6.3.1)
			CvValue groupCount = 0;
			CvValue caCount = 0;
			CvValue caType = 0;
			CvNumber readCv = 0;
			CvIndex readIndex = 0;
			uint32_t manufacturer = 0; // Last byte is the DCC manufacturer ID.
			uint32_t product = 0;
			std::string name;
			std::vector<CvValue> blocks;
			std::vector<CvValue>::size_type nextBlock = 0;
			// Version of block 04 structure, defines the number of functions.
			CvValue functionMappingVersion = 0;
			std::vector<DecoderDataMfxFunctionMapping> functionMappings;

			// Additional parsed mfx configuration blocks (CV number 0 = not reported by decoder)
			CvNumber nameCv = 0;       // Block 0x01, CA 0x18: idx 1..16 = 16-char ASCII loco name (0-terminated)
			CvNumber accelBrakeCv = 0; // Block 0x05, CA 0x13: idx 1 = accel, idx 2 = brake
			CvValue accel = 0;
			CvValue brake = 0;
			CvNumber trimCv = 0;       // Block 0x05, CA 0x14: idx 1 = forward trim (128=100%), idx 2 = reverse trim
			CvValue trimFwd = 128;
			CvValue trimRev = 128;
			CvNumber speedCv = 0;      // Block 0x05, CA 0x17: idx 1 = Vmin, idx 2 = Vmax
			CvValue vmin = 0;
			CvValue vmax = 0;
			CvNumber volumeCv = 0;     // Block 0x08, CA 0x10: idx 1 = master volume
			CvValue volume = 0;
			std::vector<DecoderDataMfxHardwareOutput> hardwareOutputs; // Block 0x06, CA 0x10: LV, LH, AUX1..
			std::vector<DecoderDataMfxMsd3Rule> msd3Mappings;          // Block 0x04, CA 0x22: 80 mSD3 mapping rows (config level 4)
			std::vector<DecoderDataMfxSoundSlot> soundSlots;           // Block 0x06 v3, CA 0x12: individual sound volumes

			// Chapter 6.3.1: the function definitions in block 04 are ordered from F0 on.
			// The central units ignore the index table of block 02, so do we.
			inline std::vector<DataModel::LocoFunctionEntry> GetLocoFunctions() const
			{
				// Version 1 contains F0-F15 followed by FS, FF and sensor inputs.
				const size_t maxFunctions = ((functionMappingVersion <= 1) ? 16 : DataModel::NumberOfLocoFunctions);
				std::vector<DataModel::LocoFunctionEntry> out;
				for (size_t nr = 0; (nr < functionMappings.size()) && (nr < maxFunctions); ++nr)
				{
					const DecoderDataMfxFunctionMapping& mapping = functionMappings[nr];
					if (mapping.icon == DataModel::LocoFunctionIconNone)
					{
						continue;
					}
					DataModel::LocoFunctionEntry entry;
					entry.nr = static_cast<DataModel::LocoFunctionNr>(nr);
					entry.type = mapping.type;
					entry.icon = mapping.icon;
					entry.timer = 0;
					out.push_back(entry);
				}
				return out;
			}
	};
}} // namespace
