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

#include <iostream>

#include "Logger/Logger.h"
#include "Logger/LoggerServer.h"
#include "Utils/Utils.h"

using std::string;

namespace Logger
{
	LoggerServer::~LoggerServer()
	{
		// delete all client memory
		{
			std::lock_guard<std::mutex> guard(clientMutex);
			while (clients.size() > 0)
			{
				LoggerClient* client = clients.back();
				clients.pop_back();
				delete client;
			}
		}

		// delete all logger memory
		while (loggers.size() > 0)
		{
			Logger* logger = loggers.back();
			loggers.pop_back();
			delete logger;
		}
	}

	Logger* LoggerServer::GetLogger(const std::string& component)
	{
		for (auto logger : loggers)
		{
			if (logger->IsComponent(component))
			{
				return logger;
			}
		}
		Logger* logger = new Logger(*this, component);
		loggers.push_back(logger);
		return logger;
	}

	void LoggerServer::Send(const std::string& text)
	{
		std::lock_guard<std::mutex> guard(clientMutex);
		for (auto client : clients)
		{
			client->Send(text);
		}
		if (text.find("HTTP request:") == std::string::npos
			&& text.find("HTTP Anfrage:") == std::string::npos
			&& text.find("Petición HTTP:") == std::string::npos)
		{
			std::string line = text;
			while (!line.empty() && (line.back() == '\n' || line.back() == '\r'))
			{
				line.pop_back();
			}
			if (!line.empty())
			{
				history.push_back(std::move(line));
				if (history.size() > 600)
				{
					history.pop_front();
				}
			}
		}
	}

	std::string LoggerServer::GetRecentLogs() const
	{
		std::lock_guard<std::mutex> guard(clientMutex);
		std::string out;
		out.reserve(history.size() * 80);
		for (const auto& line : history)
		{
			out += line;
			out += '\n';
		}
		return out;
	}

	void LoggerServer::ClearRecentLogs()
	{
		std::lock_guard<std::mutex> guard(clientMutex);
		history.clear();
	}
}
