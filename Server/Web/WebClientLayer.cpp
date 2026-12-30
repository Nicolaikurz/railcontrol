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

#include <climits>
#include <cstdio>
#include <cstdlib>
#include <deque>
#include <fstream>
#include <limits>
#include <map>
#include <mutex>
#include <sstream>
#include <string>
#include <vector>

#include "DataModel/DataModel.h"
#include "DataModel/Layer.h"
#include "DataModel/ObjectIdentifier.h"
#include "Server/Web/HtmlTagAccessory.h"
#include "Server/Web/HtmlTagButtonCancel.h"
#include "Server/Web/HtmlTagButtonOK.h"
#include "Server/Web/HtmlTagButtonPopupWide.h"
#include "Server/Web/HtmlTagCounter.h"
#include "Server/Web/HtmlTagFeedback.h"
#include "Server/Web/HtmlTagInputHidden.h"
#include "Server/Web/HtmlTagInputTextWithLabel.h"
#include "Server/Web/HtmlTagRoute.h"
#include "Server/Web/HtmlTagSignal.h"
#include "Server/Web/HtmlTagSwitch.h"
#include "Server/Web/HtmlTagText.h"
#include "Server/Web/HtmlTagTrack.h"
#include "Server/Web/WebClientLayer.h"
#include "Utils/Utils.h"

using namespace DataModel;
using LayoutPosition = DataModel::LayoutItem::LayoutPosition;
using std::map;
using std::string;
using std::to_string;

namespace Server { namespace Web
{
	void WebClientLayer::RegisterCommands(WebClientCommands& commands)
	{
		commands.Add("layeredit", [this](const Arguments& arguments) { HandleLayerEdit(arguments); });
		commands.Add("layersave", [this](const Arguments& arguments) { HandleLayerSave(arguments); });
		commands.Add("layerlist", [this](const Arguments&) { HandleLayerList(); });
		commands.Add("layeraskdelete", [this](const Arguments& arguments) { HandleLayerAskDelete(arguments); });
		commands.Add("layerdelete", [this](const Arguments& arguments) { HandleLayerDelete(arguments); });
		commands.Add("layerselector", [this](const Arguments& arguments) { HandleLayerSelector(arguments); });
		commands.Add("layout", [this](const Arguments& arguments) { HandleLayout(arguments); });
		commands.Add("movegroup", [this](const Arguments& arguments) { HandleMoveGroup(arguments); });
		commands.Add("rotate", [this](const Arguments& arguments) { HandleRotate(arguments); });
		commands.Add("planxmlexport", [this](const Arguments&) { HandlePlanXmlExport(); });
		commands.AddWithPostFile("planxmlpreloadsave", [this](const Arguments& arguments, const string& postFile) { HandlePlanXmlPreloadSave(arguments, postFile); });
		commands.Add("planxmlpreloadget", [this](const Arguments& arguments) { HandlePlanXmlPreloadGet(arguments); });
		commands.Add("planxmlpreloadclear", [this](const Arguments&) { HandlePlanXmlPreloadClear(); });
		commands.Add("layercreatejson", [this](const Arguments& arguments) { HandleLayerCreateJson(arguments); });
	}

	void WebClientLayer::HandleLayerEdit(const map<string, string>& arguments)
	{
		HtmlTag content;
		LayerID layerID = Utils::Utils::GetIntegerMapEntry(arguments, "layer", LayerNone);
		string name = Languages::GetText(Languages::TextNew);

		if (layerID != LayerNone)
		{
			Layer* layer = manager.GetLayer(layerID);
			if (layer != nullptr)
			{
				name = layer->GetName();
			}
		}

		content.AddChildTag(HtmlTag("h1").AddContent(name).AddId("popup_title"));
		HtmlTag form("form");
		form.AddId("editform");
		form.AddChildTag(HtmlTagInputHidden("cmd", "layersave"));
		form.AddChildTag(HtmlTagInputHidden("layer", to_string(layerID)));
		form.AddChildTag(HtmlTagInputTextWithLabel("name", Languages::TextName, name).AddAttribute("onkeyup", "updateName();"));
		content.AddChildTag(HtmlTag("div").AddClass("popup_content").AddChildTag(form));
		content.AddChildTag(HtmlTagButtonCancel());
		content.AddChildTag(HtmlTagButtonOK());
		client.ReplyHtmlWithHeader(content);
	}

	void WebClientLayer::HandleLayerSave(const map<string, string>& arguments)
	{
		LayerID layerID = Utils::Utils::GetIntegerMapEntry(arguments, "layer", LayerNone);
		string name = Utils::Utils::GetStringMapEntry(arguments, "name");
		string result;

		if (!manager.LayerSave(layerID, name, result))
		{
			client.ReplyResponse(WebClientReply::ResponseError, result);
			return;
		}

		client.ReplyResponse(WebClientReply::ResponseInfo, Languages::TextLayerSaved, name);
	}

	void WebClientLayer::HandleLayerAskDelete(const map<string, string>& arguments)
	{
		LayerID layerID = Utils::Utils::GetIntegerMapEntry(arguments, "layer", LayerNone);

		if (layerID == LayerNone)
		{
			client.ReplyHtmlWithHeaderAndParagraph(Languages::TextLayerDoesNotExist);
			return;
		}

		if (layerID == LayerUndeletable)
		{
			client.ReplyHtmlWithHeaderAndParagraph(Languages::TextLayer1IsUndeletable);
			return;
		}

		const Layer* layer = manager.GetLayer(layerID);
		if (layer == nullptr)
		{
			client.ReplyHtmlWithHeaderAndParagraph(Languages::GetText(Languages::TextLayerDoesNotExist));
			return;
		}

		HtmlTag content;
		content.AddContent(HtmlTag("h1").AddContent(Languages::TextDeleteLayer));
		content.AddContent(HtmlTag("p").AddContent(Languages::TextAreYouSureToDelete, layer->GetName()));
		content.AddContent(HtmlTag("form").AddId("editform")
			.AddContent(HtmlTagInputHidden("cmd", "layerdelete"))
			.AddContent(HtmlTagInputHidden("layer", to_string(layerID))
			));
		content.AddContent(HtmlTagButtonCancel());
		content.AddContent(HtmlTagButtonOK());
		client.ReplyHtmlWithHeader(content);
	}

	void WebClientLayer::HandleLayerDelete(const map<string, string>& arguments)
	{
		LayerID layerID = Utils::Utils::GetIntegerMapEntry(arguments, "layer", LayerNone);

		if (layerID == LayerNone)
		{
			client.ReplyResponse(WebClientReply::ResponseError, Languages::TextLayerDoesNotExist);
			return;
		}

		if (layerID == LayerUndeletable)
		{
			client.ReplyResponse(WebClientReply::ResponseError, Languages::TextLayer1IsUndeletable);
			return;
		}

		const Layer* layer = manager.GetLayer(layerID);
		if (layer == nullptr)
		{
			client.ReplyResponse(WebClientReply::ResponseError, Languages::TextLayerDoesNotExist);
			return;
		}

		string name = layer->GetName();
		string result;
		if (!manager.LayerDelete(layerID, result))
		{
			client.ReplyResponse(WebClientReply::ResponseError, result);
			return;
		}

		client.ReplyResponse(WebClientReply::ResponseInfo, Languages::TextLayerDeleted, name);
	}

	void WebClientLayer::HandleLayerList()
	{
		HtmlTag content;
		content.AddChildTag(HtmlTag("h1").AddContent(Languages::TextLayers));
		HtmlTag table("table");
		const map<string,LayerID> layerList = manager.LayerListByName();
		map<string,string> layerArgument;
		for (const std::pair<const string,LayerID>& layer : layerList)
		{
			HtmlTag row("tr");
			row.AddChildTag(HtmlTag("td").AddContent(layer.first));
			string layerIdString = to_string(layer.second);
			layerArgument["layer"] = layerIdString;
			row.AddChildTag(HtmlTag("td").AddChildTag(HtmlTagButtonPopupWide(Languages::TextEdit, "layeredit_" + layerIdString, layerArgument, "layerlist")));
			if (layer.second != LayerUndeletable)
			{
				row.AddChildTag(HtmlTag("td").AddChildTag(HtmlTagButtonPopupWide(Languages::TextDelete, "layeraskdelete_" + layerIdString, layerArgument)));
			}
			table.AddChildTag(row);
		}
		content.AddChildTag(HtmlTag("div").AddClass("popup_content").AddChildTag(table));
		content.AddChildTag(HtmlTagButtonCancel());
		content.AddChildTag(HtmlTagButtonPopupWide(Languages::TextNew, "layeredit_0", "layerlist"));
		client.ReplyHtmlWithHeader(content);
	}

	void WebClientLayer::HandleLayerSelector(const map<string,string>& arguments)
	{
		const LayerID layerID = Utils::Utils::GetIntegerMapEntry(arguments, "layer");
		client.ReplyHtmlWithHeader(html.HtmlTagLayerSelector(layerID));
	}

	void WebClientLayer::HandleLayout(const map<string, string>& arguments)
	{
		const LayerID layer = static_cast<LayerID>(Utils::Utils::GetIntegerMapEntry(arguments, "layer", INT_MIN));
		HtmlTag content;

		if (layer < LayerUndeletable)
		{
			const map<FeedbackID,Feedback*>& feedbacks = manager.FeedbackList();
			for (const std::pair<const FeedbackID,Feedback*>& f : feedbacks)
			{
				const Feedback* feedback = f.second;
				if (!feedback->CheckControl(layer))
				{
					continue;
				}
				content.AddChildTag(HtmlTagFeedback(feedback, true));
			}
			client.ReplyHtmlWithHeader(content);
			return;
		}

		const map<TextID,DataModel::Text*>& texts = manager.TextList();
		for (const std::pair<const TextID,DataModel::Text*>& text : texts)
		{
			if (!text.second->IsVisibleOnLayer(layer))
			{
				continue;
			}
			content.AddChildTag(HtmlTagText(text.second));
		}

		const map<TrackID,DataModel::Track*>& tracks = manager.TrackList();
		for (const std::pair<const TrackID,DataModel::Track*>& track : tracks)
		{
			if (!track.second->IsVisibleOnLayer(layer))
			{
				continue;
			}
			content.AddChildTag(HtmlTagTrack(manager, track.second));
		}

		const map<SignalID,DataModel::Signal*>& signals = manager.SignalList();
		for (const std::pair<const SignalID,DataModel::Signal*>& signal : signals)
		{
			if (!signal.second->IsVisibleOnLayer(layer))
			{
				continue;
			}
			content.AddChildTag(HtmlTagSignal(manager, signal.second));
		}

		const map<AccessoryID,DataModel::Accessory*>& accessories = manager.AccessoryList();
		for (const std::pair<const AccessoryID,DataModel::Accessory*>& accessory : accessories)
		{
			if (!accessory.second->IsVisibleOnLayer(layer))
			{
				continue;
			}
			content.AddChildTag(HtmlTagAccessory(accessory.second));
		}

		const map<SwitchID,DataModel::Switch*>& switches = manager.SwitchList();
		for (const std::pair<const SwitchID,DataModel::Switch*>& mySwitch : switches)
		{
			if (!mySwitch.second->IsVisibleOnLayer(layer))
			{
				continue;
			}
			content.AddChildTag(HtmlTagSwitch(mySwitch.second));
		}

		const map<FeedbackID,Feedback*>& feedbacks = manager.FeedbackList();
		for (const std::pair<const FeedbackID,Feedback*>& feedback : feedbacks)
		{
			if (!feedback.second->IsVisibleOnLayer(layer))
			{
				continue;
			}
			content.AddChildTag(HtmlTagFeedback(feedback.second));
		}

		const map<RouteID,DataModel::Route*>& routes = manager.RouteList();
		for (const std::pair<const RouteID,DataModel::Route*>& route : routes)
		{
			if (!route.second->IsVisibleOnLayer(layer))
			{
				continue;
			}
			content.AddChildTag(HtmlTagRoute(route.second));
		}

		const map<CounterID,DataModel::Counter*>& counters = manager.CounterList();
		for (const std::pair<const CounterID,DataModel::Counter*>& counter : counters)
		{
			if (!counter.second->IsVisibleOnLayer(layer))
			{
				continue;
			}
			content.AddChildTag(HtmlTagCounter(counter.second));
		}

		client.ReplyHtmlWithHeader(content);
	}

	void WebClientLayer::HandleMoveGroup(const map<string, string>& arguments)
	{
		// expected arguments: ids=track3,switch5,... dx=<int> dy=<int>
		const int deltaX = Utils::Utils::GetIntegerMapEntry(arguments, "dx", 0);
		const int deltaY = Utils::Utils::GetIntegerMapEntry(arguments, "dy", 0);
		const int maxDelta = static_cast<int>(std::numeric_limits<LayoutPosition>::max());
		if ((deltaX < -maxDelta) || (deltaX > maxDelta) || (deltaY < -maxDelta) || (deltaY > maxDelta))
		{
			client.ReplyResponse(WebClientReply::ResponseError, Languages::TextUnableToCalculatePosition);
			return;
		}

		std::deque<string> idStrings;
		Utils::Utils::SplitString(Utils::Utils::GetStringMapEntry(arguments, "ids"), ",", idStrings);
		std::vector<ObjectIdentifier> identifiers;
		for (const string& idString : idStrings)
		{
			if (idString.empty())
			{
				continue;
			}
			identifiers.push_back(ObjectIdentifier(idString));
		}

		string result;
		if (!manager.LayoutItemsMove(identifiers, static_cast<LayoutPosition>(deltaX), static_cast<LayoutPosition>(deltaY), result))
		{
			client.ReplyResponse(WebClientReply::ResponseError, result);
			return;
		}
		client.ReplyResponse(WebClientReply::ResponseInfo, result);
	}

	void WebClientLayer::HandleRotate(const map<string, string>& arguments)
	{
		string result;
		manager.LayoutItemRotate(ObjectIdentifier(arguments), result);
		client.ReplyHtmlWithHeaderAndParagraph(result);
	}

	namespace
	{
		string EscapeXmlAttr(const string& in)
		{
			string out;
			out.reserve(in.size());
			for (const char c : in)
			{
				switch (c)
				{
					case '&': out += "&amp;"; break;
					case '<': out += "&lt;"; break;
					case '>': out += "&gt;"; break;
					case '"': out += "&quot;"; break;
					case '\'': out += "&apos;"; break;
					default: out += c; break;
				}
			}
			return out;
		}

		const char* RotationToRocrailOri(const LayoutItem::LayoutRotation rot)
		{
			switch (rot)
			{
				case LayoutItem::Rotation0: return "north";
				case LayoutItem::Rotation90: return "west";
				case LayoutItem::Rotation180: return "south";
				case LayoutItem::Rotation270: return "east";
				default: return "west";
			}
		}

		const char* ProtocolToRocrailProt(const Protocol p)
		{
			if (p == ProtocolDCC) return "N";
			if (p == ProtocolMM || p == ProtocolMM1 || p == ProtocolMM2 || p == ProtocolMFX) return "M";
			return "D";
		}
	}

	void WebClientLayer::HandleLayerCreateJson(const map<string, string>& arguments)
	{
		const string name = Utils::Utils::GetStringMapEntry(arguments, "name", "Import");
		string result;
		if (!manager.LayerSave(LayerNone, name, result))
		{
			client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":false,\"error\":\"" + EscapeXmlAttr(result) + "\"}"));
			return;
		}
		LayerID createdId = LayerNone;
		for (const auto& entry : manager.LayerListByName())
		{
			if (entry.first == name)
			{
				createdId = entry.second;
				break;
			}
			if (entry.second > createdId)
			{
				createdId = entry.second;
			}
		}
		client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":true,\"id\":" + to_string(static_cast<unsigned int>(createdId)) + "}"));
	}

	void WebClientLayer::HandlePlanXmlExport()
	{
		string xml = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n";
		xml += "<plan title=\"RailControl\" rocrailversion=\"2.1\" healthy=\"true\">\n";

		map<LayerID, int> layerToZ;
		int zIdx = 0;
		for (const auto& entry : manager.LayerListByName())
		{
			const LayerID lid = entry.second;
			layerToZ[lid] = zIdx;
			xml += "  <zlevel title=\"" + EscapeXmlAttr(entry.first) + "\" z=\"" + to_string(zIdx) + "\"/>\n";
			++zIdx;
		}
		if (layerToZ.empty())
		{
			layerToZ[LayerUndeletable] = 0;
			xml += "  <zlevel title=\"Ebene 1\" z=\"0\"/>\n";
		}

		xml += "  <tklist>\n";
		for (const auto& entry : manager.TrackList())
		{
			const Track* tr = entry.second;
			if (!tr || tr->GetVisible() != LayoutItem::VisibleYes) continue;
			const auto zit = layerToZ.find(static_cast<LayerID>(tr->GetPosZ()));
			if (zit == layerToZ.end()) continue;
			const char* ttype = "straight";
			if (tr->GetTrackType() == TrackTypeTurn) ttype = "curve";
			else if (tr->GetTrackType() == TrackTypeEnd) ttype = "buffer";
			else if (tr->GetTrackType() == TrackTypeBridge) ttype = "bridge";
			else if (tr->GetTrackType() == TrackTypeTunnel) ttype = "tunnel";
			else if (tr->GetTrackType() == TrackTypeTunnelEnd) ttype = "tunnelend";
			else if (tr->GetTrackType() == TrackTypeLink) ttype = "connector";
			else if (tr->GetTrackType() == TrackTypeCrossingLeft) ttype = "crossingleft";
			else if (tr->GetTrackType() == TrackTypeCrossingRight) ttype = "crossingright";
			else if (tr->GetTrackType() == TrackTypeCrossingSymetric) ttype = "crossingsym";
			else if (tr->GetTrackType() == TrackTypeDoubleTurn) ttype = "dcurve";
			else if (tr->GetTrackType() == TrackTypeCrossing90) ttype = "crossing";
			else if (tr->GetTrackType() == TrackTypeTurntable) ttype = "turntable";
			else if (tr->GetTrackType() == TrackTypeTransferTable) ttype = "transfertable";
			const DataModel::LayoutItem::LayoutRotation rot = tr->GetRotation();
			const int baseX = static_cast<int>(tr->GetPosX());
			const int baseY = static_cast<int>(tr->GetPosY());
			const int len = (tr->GetTrackType() == TrackTypeStraight) ? std::max<int>(1, static_cast<int>(tr->GetHeight())) : 1;
			const bool isHoriz = (rot == LayoutItem::Rotation90 || rot == LayoutItem::Rotation270);
			for (int seg = 0; seg < len; ++seg)
			{
				const int sx = baseX + (isHoriz ? seg : 0);
				const int sy = baseY + (isHoriz ? 0 : seg);
				const string segId = (seg == 0) ? ("tk" + to_string(tr->GetID())) : ("tk" + to_string(tr->GetID()) + "_" + to_string(seg));
				xml += "    <tk id=\"" + segId
					+ "\" type=\"" + ttype
					+ "\" x=\"" + to_string(sx)
					+ "\" y=\"" + to_string(sy)
					+ "\" z=\"" + to_string(zit->second)
					+ "\" ori=\"" + RotationToRocrailOri(rot) + "\"/>\n";
			}
		}
		xml += "  </tklist>\n";

		xml += "  <swlist>\n";
		for (const auto& entry : manager.SwitchList())
		{
			const Switch* sw = entry.second;
			if (!sw || sw->GetVisible() != LayoutItem::VisibleYes) continue;
			const auto zit = layerToZ.find(static_cast<LayerID>(sw->GetPosZ()));
			if (zit == layerToZ.end()) continue;
			const char* stype = "left";
			bool dkwRight = false;
			if (sw->GetAccessoryType() == SwitchTypeRight) stype = "right";
			else if (sw->GetAccessoryType() == SwitchTypeThreeWay) stype = "threeway";
			else if (sw->GetAccessoryType() == SwitchTypeMaerklinLeft) stype = "dcrossing";
			else if (sw->GetAccessoryType() == SwitchTypeMaerklinRight) { stype = "dcrossing"; dkwRight = true; }
			xml += "    <sw id=\"" + EscapeXmlAttr(sw->GetName())
				+ "\" type=\"" + stype
				+ "\" x=\"" + to_string(static_cast<int>(sw->GetPosX()))
				+ "\" y=\"" + to_string(static_cast<int>(sw->GetPosY()))
				+ "\" z=\"" + to_string(zit->second)
				+ "\" ori=\"" + RotationToRocrailOri(sw->GetRotation())
				+ "\" addr1=\"" + to_string(sw->GetAddress())
				+ "\" prot=\"" + ProtocolToRocrailProt(sw->GetProtocol()) + "\""
				+ (dkwRight ? " dir=\"true\"" : "")
				+ (sw->GetInverted() ? " inv=\"true\"" : "") + "/>\n";
		}
		xml += "  </swlist>\n";

		xml += "  <sglist>\n";
		for (const auto& entry : manager.SignalList())
		{
			const Signal* sig = entry.second;
			if (!sig || sig->GetVisible() != LayoutItem::VisibleYes) continue;
			const auto zit = layerToZ.find(static_cast<LayerID>(sig->GetPosZ()));
			if (zit == layerToZ.end()) continue;
			xml += "    <sg id=\"" + EscapeXmlAttr(sig->GetName())
				+ "\" type=\"light\" signal=\"main\" aspects=\"2\""
				+ " x=\"" + to_string(static_cast<int>(sig->GetPosX()))
				+ "\" y=\"" + to_string(static_cast<int>(sig->GetPosY()))
				+ "\" z=\"" + to_string(zit->second)
				+ "\" ori=\"" + RotationToRocrailOri(sig->GetRotation())
				+ "\" addr=\"" + to_string(sig->GetAddress())
				+ "\" prot=\"" + ProtocolToRocrailProt(sig->GetProtocol()) + "\"/>\n";
		}
		xml += "  </sglist>\n";

		xml += "  <fblist>\n";
		for (const auto& entry : manager.FeedbackList())
		{
			const Feedback* fb = entry.second;
			if (!fb || fb->GetVisible() != LayoutItem::VisibleYes) continue;
			const auto zit = layerToZ.find(static_cast<LayerID>(fb->GetPosZ()));
			if (zit == layerToZ.end()) continue;
			xml += "    <fb id=\"" + EscapeXmlAttr(fb->GetName())
				+ "\" x=\"" + to_string(static_cast<int>(fb->GetPosX()))
				+ "\" y=\"" + to_string(static_cast<int>(fb->GetPosY()))
				+ "\" z=\"" + to_string(zit->second)
				+ "\" ori=\"" + RotationToRocrailOri(fb->GetRotation())
				+ "\" addr=\"" + to_string(fb->GetPin()) + "\"/>\n";
		}
		xml += "  </fblist>\n";
		xml += "</plan>\n";

		client.ReplyHtmlWithHeader(HtmlTag().AddContent(xml));
	}

	namespace
	{
		std::mutex g_planPreloadMutex;

		string GetPlanPreloadBasePath()
		{
			const char* xdg = std::getenv("XDG_CONFIG_HOME");
			if (xdg != nullptr && xdg[0] != '\0')
			{
				return string(xdg) + "/railcontrol/preloaded-plan";
			}
			const char* home = std::getenv("HOME");
			if (home != nullptr && home[0] != '\0')
			{
				return string(home) + "/.config/railcontrol/preloaded-plan";
			}
			return "preloaded-plan";
		}

		string EscapeJsonStr(const string& in)
		{
			string out;
			out.reserve(in.size() + 8);
			for (const char c : in)
			{
				switch (c)
				{
					case '"': out += "\\\""; break;
					case '\\': out += "\\\\"; break;
					case '\n': out += "\\n"; break;
					case '\r': out += "\\r"; break;
					case '\t': out += "\\t"; break;
					default:
						out += (static_cast<unsigned char>(c) < 0x20) ? ' ' : c;
						break;
				}
			}
			return out;
		}
	}

	void WebClientLayer::HandlePlanXmlPreloadSave(const map<string, string>& arguments, const string& postFile)
	{
		if (postFile.empty() || postFile.size() > 2 * 1024 * 1024)
		{
			client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":false,\"error\":\"Ungueltige Dateigroesse (max. 2 MB).\"}"));
			return;
		}
		if (postFile.find("<plan") == string::npos)
		{
			client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":false,\"error\":\"Keine gueltige plan.xml (<plan> fehlt).\"}"));
			return;
		}
		string name = Utils::Utils::GetStringMapEntry(arguments, "name", "plan.xml");
		if (name.empty())
		{
			name = "plan.xml";
		}
		if (name.size() > 120)
		{
			name = name.substr(0, 120);
		}
		std::lock_guard<std::mutex> lock(g_planPreloadMutex);
		const string base = GetPlanPreloadBasePath();
		const string xmlPath = base + ".xml";
		const string metaPath = base + ".meta";
		std::ofstream xout(xmlPath, std::ios::binary | std::ios::trunc);
		if (!xout.is_open())
		{
			client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":false,\"error\":\"Speichern fehlgeschlagen.\"}"));
			return;
		}
		xout.write(postFile.data(), static_cast<std::streamsize>(postFile.size()));
		xout.close();
		std::ofstream mout(metaPath, std::ios::trunc);
		if (mout.is_open())
		{
			mout << name;
			mout.close();
		}
		client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":true,\"name\":\"" + EscapeJsonStr(name) + "\",\"size\":" + to_string(postFile.size()) + "}"));
	}

	void WebClientLayer::HandlePlanXmlPreloadGet(const map<string, string>& arguments)
	{
		const bool raw = Utils::Utils::GetBoolMapEntry(arguments, "raw", false);
		std::lock_guard<std::mutex> lock(g_planPreloadMutex);
		const string base = GetPlanPreloadBasePath();
		const string xmlPath = base + ".xml";
		const string metaPath = base + ".meta";
		std::ifstream xin(xmlPath, std::ios::binary);
		if (!xin.is_open())
		{
			if (raw)
			{
				client.ReplyHtmlWithHeader(HtmlTag().AddContent(""));
			}
			else
			{
				client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":true,\"hasPreload\":false}"));
			}
			return;
		}
		std::ostringstream ss;
		ss << xin.rdbuf();
		const string content = ss.str();
		xin.close();
		if (raw)
		{
			client.ReplyHtmlWithHeader(HtmlTag().AddContent(content));
			return;
		}
		string name = "plan.xml";
		std::ifstream min(metaPath);
		if (min.is_open())
		{
			std::getline(min, name);
			min.close();
		}
		client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":true,\"hasPreload\":true,\"name\":\"" + EscapeJsonStr(name) + "\",\"size\":" + to_string(content.size()) + "}"));
	}

	void WebClientLayer::HandlePlanXmlPreloadClear()
	{
		std::lock_guard<std::mutex> lock(g_planPreloadMutex);
		const string base = GetPlanPreloadBasePath();
		std::remove((base + ".xml").c_str());
		std::remove((base + ".meta").c_str());
		client.ReplyHtmlWithHeader(HtmlTag().AddContent("{\"ok\":true}"));
	}
}} // namespace Server::Web

