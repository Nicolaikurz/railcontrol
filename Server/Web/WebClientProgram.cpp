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

#include <map>
#include <string>
#include <sys/time.h>

#include "DataModel/DataModel.h"
#include "DataModel/AccessoryConfig.h"
#include "DataModel/FeedbackConfig.h"
#include "Server/Web/HtmlTagAccessory.h"
#include "Server/Web/HtmlTagButton.h"
#include "Server/Web/HtmlTagButtonCancel.h"
#include "Server/Web/HtmlTagButtonCommandWide.h"
#include "Server/Web/HtmlTagButtonOK.h"
#include "Server/Web/HtmlTagButtonPopupWide.h"
#include "Server/Web/HtmlTagFeedback.h"
#include "Server/Web/HtmlTagInputCheckbox.h"
#include "Server/Web/HtmlTagInputCheckboxWithLabel.h"
#include "Server/Web/HtmlTagInputHidden.h"
#include "Server/Web/HtmlTagInputIntegerWithLabel.h"
#include "Server/Web/HtmlTagInputText.h"
#include "Server/Web/HtmlTagInputTextWithLabel.h"
#include "Server/Web/HtmlTagLabel.h"
#include "Server/Web/HtmlTagSelect.h"
#include "Server/Web/HtmlTagSelectWithLabel.h"
#include "Server/Web/HtmlTagSwitch.h"
#include "Server/Web/WebClientStatic.h"
#include "Utils/Integer.h"
#include "Utils/Utils.h"
#include "Version.h"
#include "Server/Web/WebClientProgram.h"

using namespace DataModel;
using LayoutPosition = DataModel::LayoutItem::LayoutPosition;
using LayoutRotation = DataModel::LayoutItem::LayoutRotation;
using Visible = DataModel::LayoutItem::Visible;
using std::map;
using std::string;
using std::to_string;

namespace Server { namespace Web
{
	void WebClientProgram::RegisterCommands(WebClientCommands& commands)
	{
		commands.Add("program", [this](const Arguments&) { HandleProgram(); });
		commands.Add("programmodeselector", [this](const Arguments& arguments) { HandleProgramModeSelector(arguments); });
		commands.Add("programread", [this](const Arguments& arguments) { HandleProgramRead(arguments); });
		commands.Add("programwrite", [this](const Arguments& arguments) { HandleProgramWrite(arguments); });
		commands.Add("getcvfields", [this](const Arguments& arguments) { HandleCvFields(arguments); });
		commands.Add("programreadmfx", [this](const Arguments& arguments) { HandleProgramReadMfx(arguments); });
		commands.Add("programwritemfx", [this](const Arguments& arguments) { HandleProgramWriteMfx(arguments); });
	}

	HtmlTag WebClientProgram::HtmlTagProgramModeSelector(const ControlID controlID, ProgramMode& mode) const
	{
		Hardware::Capabilities capabilities = manager.GetCapabilities(controlID);
		map<ProgramMode, Languages::TextSelector> programModeOptions;
		if (capabilities & (Hardware::CapabilityProgramDccDirectRead | Hardware::CapabilityProgramDccDirectWrite))
		{
			programModeOptions[ProgramModeDccDirect] = Languages::TextProgramModeDccDirect;
			if (mode == ProgramModeNone)
			{
				mode = ProgramModeDccDirect;
			}
		}
		if (capabilities & (Hardware::CapabilityProgramDccPomLocoRead | Hardware::CapabilityProgramDccPomLocoWrite))
		{
			programModeOptions[ProgramModeDccPomLoco] = Languages::TextProgramModeDccPomLoco;
			if (mode == ProgramModeNone)
			{
				mode = ProgramModeDccPomLoco;
			}
		}
		if (capabilities & (Hardware::CapabilityProgramDccPomAccessoryRead | Hardware::CapabilityProgramDccPomAccessoryWrite))
		{
			programModeOptions[ProgramModeDccPomAccessory] = Languages::TextProgramModeDccPomAccessory;
			if (mode == ProgramModeNone)
			{
				mode = ProgramModeDccPomAccessory;
			}
		}
		if (capabilities & Hardware::CapabilityProgramMmWrite)
		{
			programModeOptions[ProgramModeMm] = Languages::TextProgramModeMm;
			if (mode == ProgramModeNone)
			{
				mode = ProgramModeMm;
			}
		}
		if (capabilities & Hardware::CapabilityProgramMmPomWrite)
		{
			programModeOptions[ProgramModeMmPom] = Languages::TextProgramModeMmPom;
			if (mode == ProgramModeNone)
			{
				mode = ProgramModeMmPom;
			}
		}
		if (capabilities & (Hardware::CapabilityProgramMfxRead | Hardware::CapabilityProgramMfxWrite))
		{
			programModeOptions[ProgramModeMfx] = Languages::TextProgramModeMfx;
			if (mode == ProgramModeNone)
			{
				mode = ProgramModeMfx;
			}
		}
		if (capabilities & (Hardware::CapabilityProgramDccPageRead | Hardware::CapabilityProgramDccPageWrite))
		{
			programModeOptions[ProgramModeDccPage] = Languages::TextProgramModeDccPage;
			if (mode == ProgramModeNone)
			{
				mode = ProgramModeDccPage;
			}
		}
		if (capabilities & (Hardware::CapabilityProgramDccRegisterRead | Hardware::CapabilityProgramDccRegisterWrite))
		{
			programModeOptions[ProgramModeDccRegister] = Languages::TextProgramModeDccRegister;
			if (mode == ProgramModeNone)
			{
				mode = ProgramModeDccRegister;
			}
		}
		return HtmlTagSelectWithLabel("moderaw", Languages::TextProgramMode, programModeOptions, mode).AddAttribute("onchange", "onChangeProgramModeSelector();");
	}

	HtmlTag WebClientProgram::HtmlTagCvFields(const ControlID controlID, const ProgramMode programMode) const
	{
		HtmlTag content("div");
		content.AddId("cv_fields");
		switch (programMode)
		{
			case ProgramModeMmPom:
				content.AddChildTag(HtmlTagInputIntegerWithLabel("addressraw", Languages::TextAddress, 1, 1, 0xFF).AddChildTag(HtmlTagInputText("addresshex", "0x01", HtmlTagInput::StyleReadOnly).AddClass("disabled_integer")));
				break;

			case ProgramModeMfx:
			case ProgramModeDccPomLoco:
			case ProgramModeDccPomAccessory:
				content.AddChildTag(HtmlTagInputIntegerWithLabel("addressraw", Languages::TextAddress, 1, 1, 0x4000).AddChildTag(HtmlTagInputText("addresshex", "0x01", HtmlTagInput::StyleReadOnly).AddClass("disabled_integer")));
				break;

			default:
				content.AddChildTag(HtmlTagInputHidden("addressraw", "0"));
				break;
		}

		switch (programMode)
		{
			case ProgramModeMm:
			case ProgramModeMmPom:
				content.AddChildTag(HtmlTagInputIntegerWithLabel("cvraw", Languages::TextCV, 1, 1, 256).AddChildTag(HtmlTagInputText("cvhex", "0x01", HtmlTagInput::StyleReadOnly).AddClass("disabled_integer")));
				break;

			case ProgramModeMfx:
				content.AddChildTag(HtmlTagInputIntegerWithLabel("cvraw", Languages::TextCV, 0, 0, 1023).AddChildTag(HtmlTagInputText("cvhex", "0x00", HtmlTagInput::StyleReadOnly).AddClass("disabled_integer")));
				break;

			default:
				content.AddChildTag(HtmlTagInputIntegerWithLabel("cvraw", Languages::TextCV, 1, 1, 1024).AddChildTag(HtmlTagInputText("cvhex", "0x01", HtmlTagInput::StyleReadOnly).AddClass("disabled_integer")));
				break;
		}

		switch (programMode)
		{
			case ProgramModeMfx:
				content.AddChildTag(HtmlTagInputIntegerWithLabel("indexraw", Languages::TextIndex, 0, 0, 0x3F).AddChildTag(HtmlTagInputText("indexhex", "0x00", HtmlTagInput::StyleReadOnly).AddClass("disabled_integer")));
				break;

			default:
				content.AddChildTag(HtmlTagInputHidden("indexraw", "0"));
				break;
		}

		content.AddChildTag(HtmlTagInputIntegerWithLabel("valueraw", Languages::TextValue, 0, 0, 255).AddChildTag(HtmlTagInputText("valuehex", "0x00", HtmlTagInput::StyleReadOnly).AddClass("disabled_integer")));

		content.AddChildTag(HtmlTag("br"));
		content.AddChildTag(HtmlTagInput8BitValueWithLabel());
		content.AddChildTag(HtmlTag("br"));

		const bool isProgTrack = (programMode == ProgramModeMm)
			|| (programMode == ProgramModeDccRegister)
			|| (programMode == ProgramModeDccPage)
			|| (programMode == ProgramModeDccDirect);
		if (isProgTrack)
		{
			const Languages::Language lang = Languages::GetDefaultLanguage();
			const string warnTitle = (lang == Languages::DE)
				? "&#9888; Programmiergleis (nicht lokspezifisch): Änderungen betreffen alle Loks auf dem Gleis!"
				: ((lang == Languages::ES)
					? "&#9888; Vía de programación (no específica): ¡Los cambios afectan a todas las locomotoras!"
					: "&#9888; Programming track (not loco-specific): Changes affect all locos on the track!");
			const string confirmLbl = (lang == Languages::DE)
				? "Ich bestätige: Es steht wirklich NUR EINE Lok auf dem Gleis."
				: ((lang == Languages::ES)
					? "Confirmo: SOLO hay UNA locomotora en la vía."
					: "I confirm: ONLY ONE loco is on the track.");
			HtmlTag warnBox("div");
			warnBox.AddClass("prog_track_warning");
			warnBox.AddChildTag(HtmlTag("div").AddClass("prog_track_warning_text").AddContent(warnTitle));
			HtmlTag chkLabel("label");
			chkLabel.AddClass("prog_track_confirm_label");
			HtmlTag chk("input");
			chk.AddAttribute("type", "checkbox");
			chk.AddId("prog_track_confirm");
			chk.AddAttribute("onchange", "onChangeProgTrackConfirm();");
			chkLabel.AddChildTag(chk);
			chkLabel.AddChildTag(HtmlTag("span").AddContent(confirmLbl));
			warnBox.AddChildTag(chkLabel);
			content.AddChildTag(warnBox);
		}

		Hardware::Capabilities capabilities = manager.GetCapabilities(controlID);
		if (((programMode == ProgramModeMm) && (capabilities & Hardware::CapabilityProgramMmWrite))
			|| ((programMode == ProgramModeMmPom) && (capabilities & Hardware::CapabilityProgramMmPomWrite))
			|| ((programMode == ProgramModeMfx) && (capabilities & Hardware::CapabilityProgramMfxWrite))
			|| ((programMode == ProgramModeDccRegister) && (capabilities & Hardware::CapabilityProgramDccRegisterWrite))
			|| ((programMode == ProgramModeDccPage) && (capabilities & Hardware::CapabilityProgramDccPageWrite))
			|| ((programMode == ProgramModeDccDirect) && (capabilities & Hardware::CapabilityProgramDccDirectWrite))
			|| ((programMode == ProgramModeDccPomLoco) && (capabilities & Hardware::CapabilityProgramDccPomLocoWrite))
			|| ((programMode == ProgramModeDccPomAccessory) && (capabilities & Hardware::CapabilityProgramDccPomAccessoryWrite)))
		{
			HtmlTagButton writeButton(Languages::TextWrite, "programwrite");
			writeButton.AddId("programwrite_btn");
			writeButton.AddAttribute("onclick", "onClickProgramWrite();return false;");
			writeButton.AddClass("wide_button");
			if (isProgTrack)
			{
				writeButton.AddClass("prog_track_gated");
				writeButton.AddAttribute("disabled", "disabled");
			}
			content.AddChildTag(writeButton);
		}

		if (((programMode == ProgramModeMfx) && (capabilities & Hardware::CapabilityProgramMfxRead))
			|| ((programMode == ProgramModeDccRegister) && (capabilities & Hardware::CapabilityProgramDccRegisterRead))
			|| ((programMode == ProgramModeDccPage) && (capabilities & Hardware::CapabilityProgramDccPageRead))
			|| ((programMode == ProgramModeDccDirect) && (capabilities & Hardware::CapabilityProgramDccDirectRead))
			|| ((programMode == ProgramModeDccPomLoco) && (capabilities & Hardware::CapabilityProgramDccPomLocoRead))
			|| ((programMode == ProgramModeDccPomAccessory) && (capabilities & Hardware::CapabilityProgramDccPomAccessoryRead)))
		{
			HtmlTagButton readButton(Languages::TextRead, "programread");
			readButton.AddId("programread_btn");
			readButton.AddAttribute("onclick", "onClickProgramRead();return false;");
			readButton.AddClass("wide_button");
			if (isProgTrack)
			{
				readButton.AddClass("prog_track_gated");
				readButton.AddAttribute("disabled", "disabled");
			}
			content.AddChildTag(readButton);
		}

		return content;
	}

	HtmlTag WebClientProgram::HtmlTagMfxFields(const ControlID controlID) const
	{
		HtmlTag content("div");
		content.AddId("cv_fields_mfx");

		const Languages::Language lang = Languages::GetDefaultLanguage();
		const string scanLbl = (lang == Languages::DE) ? "mfx suchen" : ((lang == Languages::ES) ? "Buscar mfx" : "Scan mfx");
		const string editorTitle = (lang == Languages::DE) ? "mfx-Decoder-Editor" : ((lang == Languages::ES) ? "Editor de decodificador mfx" : "mfx Decoder Editor");
		const string readCfgLbl = (lang == Languages::DE) ? "Aus Decoder lesen" : ((lang == Languages::ES) ? "Leer del decodificador" : "Read from decoder");

		content.AddChildTag(HtmlTagInputIntegerWithLabel("addressmfxraw", Languages::TextAddress, 1, 1, 0x4000).AddChildTag(HtmlTagInputText("addressmfxhex", "0x01", HtmlTagInput::StyleReadOnly).AddClass("disabled_integer")));
		content.AddChildTag(HtmlTag("br"));

		const Hardware::Capabilities capabilities = manager.GetCapabilities(controlID);
		if ((capabilities & Hardware::CapabilityProgramMfxRead))
		{
			HtmlTagButton readButton(Languages::TextRead, "programreadmfx");
			readButton.AddAttribute("onclick", "onClickProgramReadMfx();return false;");
			readButton.AddClass("wide_button");
			content.AddChildTag(readButton);
		}
		HtmlTag scanButton("button");
		scanButton.AddAttribute("type", "button");
		scanButton.AddClass("wide_button");
		scanButton.AddAttribute("onclick", "onClickProgramScanMfx();return false;");
		scanButton.AddContent(scanLbl);
		content.AddChildTag(scanButton);
		content.AddChildTag(HtmlTag("br"));

		content.AddChildTag(HtmlTag("div").AddId("mfx_prog_status").AddClass("mfx_prog_status"));

		content.AddChildTag(HtmlTagInputTextWithLabel("manufacturermfx", Languages::TextManufacturer, "", HtmlTagInput::StyleReadOnly));
		content.AddChildTag(HtmlTag("br"));
		content.AddChildTag(HtmlTagInputTextWithLabel("productmfx", Languages::TextProduct, "", HtmlTagInput::StyleReadOnly));
		content.AddChildTag(HtmlTag("br"));
		content.AddChildTag(HtmlTagInputTextWithLabel("namemfx", Languages::TextName));

		// mfx Decoder Editor (existing mfx locos: read/edit name, accel/brake, vmin/vmax, trim, volume)
		HtmlTag editorSection("div");
		editorSection.AddClass("legacy_mfx_section");
		editorSection.AddChildTag(HtmlTag("hr"));
		editorSection.AddChildTag(HtmlTag("h3").AddContent(editorTitle));

		map<string, LocoID> mfxLocos;
		const map<string, LocoID> allLocos = manager.LocoIdsByName();
		for (const auto& entry : allLocos)
		{
			const LocoConfig loco = manager.GetLoco(entry.second);
			if (loco.GetLocoID() == entry.second && loco.GetProtocol() == ProtocolMFX)
			{
				mfxLocos[loco.GetName() + " (#" + to_string(loco.GetAddress()) + ")"] = entry.second;
			}
		}
		if (!mfxLocos.empty())
		{
			const LocoID firstMfxId = mfxLocos.begin()->second;
			HtmlTag row("div");
			row.AddClass("legacy_mfx_bar");
			row.AddChildTag(HtmlTagSelect("legacy_mfx_loco", mfxLocos, firstMfxId).AddAttribute("onchange", "onChangeLegacyMfxLoco();"));
			HtmlTag loadBtn("button");
			loadBtn.AddAttribute("type", "button");
			loadBtn.AddClass("wide_button");
			loadBtn.AddAttribute("onclick", "onClickLegacyMfxConfigRead();return false;");
			loadBtn.AddContent(readCfgLbl);
			row.AddChildTag(loadBtn);
			editorSection.AddChildTag(row);
			editorSection.AddChildTag(HtmlTag("div").AddId("legacy_mfx_editor").AddClass("legacy_mfx_editor"));
		}
		else
		{
			const string noMfxText = (lang == Languages::DE)
				? "Noch keine mfx-Lok gespeichert. Nutze „mfx suchen“ oben."
				: ((lang == Languages::ES)
					? "Aún no hay locomotoras mfx guardadas. Usa «Buscar mfx» arriba."
					: "No mfx locos saved yet. Use \"Scan mfx\" above.");
			editorSection.AddChildTag(HtmlTag("p").AddContent(noMfxText));
		}
		content.AddChildTag(editorSection);
		return content;
	}

	void WebClientProgram::HandleCvFields(const map<string, string>& arguments)
	{
		ControlID controlID = static_cast<ControlID>(Utils::Utils::GetIntegerMapEntry(arguments, "control", ControlNone));
		ProgramMode programMode = static_cast<ProgramMode>(Utils::Utils::GetIntegerMapEntry(arguments, "mode", ProgramModeNone));
		client.ReplyHtmlWithHeader(HtmlTagCvFields(controlID, programMode));
	}

	HtmlTag WebClientProgram::HtmlTagInput8BitValueWithLabel() const
	{
		HtmlTag content;
		content.AddChildTag(HtmlTagLabel(Languages::TextValue, "valueraw0"));
		for (int bit = 7; bit >= 0; --bit)
		{
			content.AddChildTag(HtmlTagInputBitValue("valueraw" + to_string(bit)));
		}
		return content;
	}

	HtmlTag WebClientProgram::HtmlTagInputBitValue(string name) const
	{
		HtmlTagInputCheckbox checkbox(name, name);
		checkbox.AddAttribute("onclick", "updateCvValue();");
		return checkbox;
	}

	void WebClientProgram::HandleProgram()
	{
		HtmlTag content;
		content.AddChildTag(HtmlTag("h1").AddContent(Languages::TextProgrammer));
		HtmlTag tabMenu("div");
		tabMenu.AddChildTag(WebClientStatic::HtmlTagTabMenuItem("raw", Languages::TextDirect, true));
		std::map<ControlID,string> controls = manager.ControlListNames(Hardware::CapabilityProgram);
		if (controls.size() == 0)
		{
			client.ReplyHtmlWithHeader(HtmlTag("p").AddContent(Languages::TextNoControlSupportsProgramming));
			return;
		}
		std::map<ControlID, string> mfxControls;
		for (const std::pair<const ControlID, string>& control : controls)
		{
			const Hardware::Capabilities capabilities = manager.GetCapabilities(control.first);
			if ((capabilities & (Hardware::CapabilityProgramMfxRead | Hardware::CapabilityProgramMfxWrite)) != 0)
			{
				mfxControls.insert(control);
			}
		}
		if (!mfxControls.empty())
		{
			tabMenu.AddChildTag(WebClientStatic::HtmlTagTabMenuItem("mfx", Languages::TextMfx));
		}
		/* FIXME: Tab MM and Tab DCC incomplete
		unsigned int controlCountMm = 0;
		unsigned int controlCountDcc = 0;
		for (auto control : controls)
		{
			Hardware::Capabilities capabilities = manager.GetCapabilities(control.first);
			if (capabilities & Hardware::CapabilityProgramMmWrite)
			{
				++controlCountMm;
			}
			if (capabilities & (Hardware::CapabilityProgramDccDirectRead | Hardware::CapabilityProgramDccDirectWrite))
			{
				++controlCountDcc;
			}
		}

		if (controlCountMm > 0)
		{
			tabMenu.AddChildTag(WebClientStatic::HtmlTagTabMenuItem("mm", Languages::TextMaerklinMotorola));
		}
		if (controlCountDcc > 0)
		{
			tabMenu.AddChildTag(WebClientStatic::HtmlTagTabMenuItem("dcc", Languages::TextDcc));
		}
		*/
		content.AddChildTag(tabMenu);

		HtmlTag programContent("div");
		programContent.AddClass("popup_content");

		HtmlTag rawContent("div");
		rawContent.AddId("tab_raw");
		rawContent.AddClass("tab_content");
		rawContent.AddClass("narrow_label");
		HtmlTag controlSelector = WebClientStatic::HtmlTagControlProgrammer("controlraw", controls);
		rawContent.AddChildTag(controlSelector);

		const ControlID controlIdFirst = controls.begin()->first;
		HtmlTag programModeSelector("div");
		programModeSelector.AddId("program_mode_selector");
		ProgramMode programMode = ProgramModeNone;
		programModeSelector.AddChildTag(HtmlTagProgramModeSelector(controlIdFirst, programMode));
		rawContent.AddChildTag(programModeSelector);
		rawContent.AddChildTag(HtmlTagCvFields(controlIdFirst, programMode));
		programContent.AddChildTag(rawContent);

		if (!mfxControls.empty())
		{
			const ControlID mfxControlIdFirst = mfxControls.begin()->first;
			HtmlTag mfxContent("div");
			mfxContent.AddId("tab_mfx");
			mfxContent.AddClass("tab_content");
			mfxContent.AddClass("narrow_label");
			mfxContent.AddClass("hidden");
			mfxContent.AddChildTag(WebClientStatic::HtmlTagControlProgrammer("controlmfx", mfxControls));
			mfxContent.AddChildTag(HtmlTagMfxFields(mfxControlIdFirst));
			programContent.AddChildTag(mfxContent);
		}

		/* FIXME: Tab MM incomplete
		HtmlTag mmContent("div");
		mmContent.AddId("tab_mm");
		mmContent.AddClass("tab_content");
		mmContent.AddClass("hidden");
		mmContent.AddContent("MM");
		programContent.AddChildTag(mmContent);
		*/

		/* FIXME: Tab DCC incomplete
		HtmlTag dccContent("div");
		dccContent.AddId("tab_dcc");
		dccContent.AddClass("tab_content");
		dccContent.AddClass("hidden");
		dccContent.AddContent("DCC");
		programContent.AddChildTag(dccContent);
		*/

		content.AddChildTag(programContent);
		content.AddChildTag(HtmlTagButtonCancel());
		client.ReplyHtmlWithHeader(content);
	}

	void WebClientProgram::HandleProgramModeSelector(const map<string, string>& arguments)
	{
		ControlID controlID = static_cast<ControlID>(Utils::Utils::GetIntegerMapEntry(arguments, "control"));
		ProgramMode mode = static_cast<ProgramMode>(Utils::Utils::GetIntegerMapEntry(arguments, "mode"));
		return client.ReplyHtmlWithHeader(HtmlTagProgramModeSelector(controlID, mode));
	}

	void WebClientProgram::HandleProgramRead(const map<string, string>& arguments)
	{
		ControlID controlID = static_cast<ControlID>(Utils::Utils::GetIntegerMapEntry(arguments, "control"));
		CvNumber cv = static_cast<CvNumber>(Utils::Utils::GetIntegerMapEntry(arguments, "cv"));
		ProgramMode mode = static_cast<ProgramMode>(Utils::Utils::GetIntegerMapEntry(arguments, "mode"));
		switch (mode)
		{
			case ProgramModeDccRegister:
			case ProgramModeDccPage:
			case ProgramModeDccDirect:
				manager.ProgramRead(controlID, mode, 0, cv);
				break;

			case ProgramModeDccPomLoco:
			case ProgramModeDccPomAccessory:
			case ProgramModeMfx:
			{
				Address address = static_cast<Address>(Utils::Utils::GetIntegerMapEntry(arguments, "address"));
				manager.ProgramRead(controlID, mode, address, cv);
				break;
			}

			default:
				break;
		}
		client.ReplyHtmlWithHeaderAndParagraph(Languages::TextProgramDccDirectRead, cv);
	}

	void WebClientProgram::HandleProgramWrite(const map<string, string>& arguments)
	{
		ControlID controlID = static_cast<ControlID>(Utils::Utils::GetIntegerMapEntry(arguments, "control"));
		ProgramMode mode = static_cast<ProgramMode>(Utils::Utils::GetIntegerMapEntry(arguments, "mode"));
		CvNumber cv = static_cast<CvNumber>(Utils::Utils::GetIntegerMapEntry(arguments, "cv"));
		CvValue value = static_cast<CvValue>(Utils::Utils::GetIntegerMapEntry(arguments, "value"));
		switch (mode)
		{
			case ProgramModeMm:
			case ProgramModeDccRegister:
			case ProgramModeDccPage:
			case ProgramModeDccDirect:
				manager.ProgramWrite(controlID, mode, 0, cv, value);
				break;

			case ProgramModeMmPom:
			case ProgramModeDccPomLoco:
			case ProgramModeDccPomAccessory:
			case ProgramModeMfx:
			{
				Address address = static_cast<Address>(Utils::Utils::GetIntegerMapEntry(arguments, "address"));
				manager.ProgramWrite(controlID, mode, address, cv, value);
				break;
			}

			default:
				break;
		}
		client.ReplyHtmlWithHeaderAndParagraph(Languages::TextProgramDccDirectWrite, cv, value);
	}

	void WebClientProgram::HandleProgramReadMfx(const map<string, string>& arguments)
	{
		const ControlID controlID = static_cast<ControlID>(Utils::Utils::GetIntegerMapEntry(arguments, "control"));
		Address address = static_cast<Address>(Utils::Utils::GetIntegerMapEntry(arguments, "addressmfx"));
		if (address == 0)
		{
			address = static_cast<Address>(Utils::Utils::GetIntegerMapEntry(arguments, "address"));
		}
		if (address > 0)
		{
			manager.ProgramReadMfx(controlID, address);
		}
		client.ReplyHtmlWithHeaderAndParagraph(Languages::TextProgramMfxRead, address, 0, 0);
	}

	void WebClientProgram::HandleProgramWriteMfx(__attribute__((unused)) const map<string, string>& arguments)
	{
	}
}} // namespace Server::Web

