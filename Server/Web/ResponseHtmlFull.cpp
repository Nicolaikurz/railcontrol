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

#include <sstream>
#include <string>

#include "Server/Web/ResponseHtmlFull.h"
#include "Version.h"

namespace Server { namespace Web
{
	ResponseHtmlFull::operator std::string()
	{
		std::stringstream reply;
		reply << *this;
		return reply.str();
	}

	std::ostream& operator<<(std::ostream& stream, const ResponseHtmlFull& response)
	{
		stream << "HTTP/1.1 " << std::to_string(response.responseCode) << " " << ResponseHtml::responseTexts.at(response.responseCode) << "\r\n";
		for (auto& header : response.headers)
		{
			stream << header.first << ": " << header.second << "\r\n";
		}

		std::stringstream body;
		body << "<!DOCTYPE html>";

		const std::string assetVer = "?v=" + std::to_string(GetVersionInfoCompileTimestamp());
		HtmlTag head("head");
		head.AddChildTag(HtmlTag("title").AddId("title").AddContent(response.title));
		head.AddChildTag(HtmlTag("link").AddAttribute("rel", "stylesheet").AddAttribute("type", "text/css").AddAttribute("href", "/style.css" + assetVer));
		head.AddChildTag(HtmlTag("link").AddAttribute("rel", "stylesheet").AddAttribute("type", "text/css").AddAttribute("href", "/mobile.css" + assetVer));
		head.AddChildTag(HtmlTag("script").AddAttribute("type", "application/javascript").AddAttribute("src", "/nosleep.js"));
		head.AddChildTag(HtmlTag("script").AddAttribute("type", "application/javascript").AddAttribute("src", "/javascript.js" + assetVer));
		head.AddChildTag(HtmlTag("script").AddAttribute("type", "application/javascript").AddAttribute("src", "/mobile.js" + assetVer));
		head.AddChildTag(HtmlTag("meta").AddAttribute("name", "viewport").AddAttribute("content", "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover"));
		head.AddChildTag(HtmlTag("meta").AddAttribute("name", "theme-color").AddAttribute("content", "#0d1117"));
		head.AddChildTag(HtmlTag("meta").AddAttribute("name", "apple-mobile-web-app-capable").AddAttribute("content", "yes"));
		head.AddChildTag(HtmlTag("meta").AddAttribute("name", "apple-mobile-web-app-title").AddAttribute("content", "RailControl"));
		head.AddChildTag(HtmlTag("meta").AddAttribute("name", "apple-mobile-web-app-status-bar-style").AddAttribute("content", "black-translucent"));
		head.AddChildTag(HtmlTag("link").AddAttribute("rel", "apple-touch-icon").AddAttribute("sizes", "180x180").AddAttribute("href", "/apple-touch-icon.png"));
		head.AddChildTag(HtmlTag("link").AddAttribute("rel", "icon").AddAttribute("type", "image/png").AddAttribute("sizes", "192x192").AddAttribute("href", "/icon-192.png"));
		head.AddChildTag(HtmlTag("link").AddAttribute("rel", "manifest").AddAttribute("href", "/manifest.json"));
		head.AddChildTag(HtmlTag("meta").AddAttribute("name", "robots").AddAttribute("content", "noindex,nofollow"));

		body << HtmlTag("html").AddChildTag(head).AddChildTag(response.content);

		std::string bodyString(body.str());

		stream << "Content-Length: " << bodyString.size();
		stream << "\r\n\r\n";
		stream << bodyString;
		return stream;
	}
}} // namespace Server::Web
