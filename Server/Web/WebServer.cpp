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
#include <arpa/inet.h>
#include <cstdlib>
#include <cstring>		//memset
#include <fstream>
#include <ifaddrs.h>
#include <netinet/in.h>
#include <signal.h>
#include <sstream>
#include <sys/socket.h>
#include <sys/stat.h>
#include <thread>
#include <unistd.h>

#ifdef WITH_OPENSSL
#include <openssl/ssl.h>
#include <openssl/err.h>
#endif

#include "ControlInterface.h"
#include "DataTypes.h"
#include "DataModel/LocoBase.h"
#include "DataModel/LocoConfig.h"
#include "DataModel/LocoFunctions.h"
#include "DataModel/ObjectIdentifier.h"
#include "Hardware/Protocols/DecoderDataMfx.h"
#include "Languages.h"
#include "RailControl.h"
#include "Utils/Network.h"
#include "Utils/Utils.h"
#include "Version.h"
#include "Server/Web/WebClient.h"
#include "Server/Web/WebServer.h"

using std::map;
using std::thread;
using std::string;
using std::to_string;
using std::vector;

using DataModel::LocoBase;
using DataModel::LocoConfig;
using DataModel::LocoFunctionNr;
using DataModel::LocoFunctionState;
using DataModel::ObjectIdentifier;
using DataModel::Route;
using DataModel::Track;

namespace Server { namespace Web
{
#ifdef WITH_OPENSSL
	class WebServer::HttpsListener : public Network::TcpServer
	{
		public:
			HttpsListener(WebServer& parent, const std::string& addr, const unsigned short port)
			:	Network::TcpServer(addr, port, "WebServerHTTPS"),
				parent(parent)
			{
			}

			void Start()
			{
				StartTcpServer();
			}

			void Stop()
			{
				TerminateTcpServer();
			}

			void Work(Network::TcpConnection* connection) override
			{
				parent.WorkTls(connection);
			}

		private:
			WebServer& parent;
	};
#endif

	namespace
	{
		bool FileExistsNonEmpty(const std::string& path)
		{
			if (path.empty()) return false;
			struct stat st;
			return (stat(path.c_str(), &st) == 0 && S_ISREG(st.st_mode) && st.st_size > 0);
		}

		std::string GetDefaultSslDir()
		{
			const char* xdg = std::getenv("XDG_CONFIG_HOME");
			if (xdg != nullptr && xdg[0] != '\0')
			{
				return std::string(xdg) + "/railcontrol/ssl";
			}
			const char* home = std::getenv("HOME");
			if (home != nullptr && home[0] != '\0')
			{
				return std::string(home) + "/.config/railcontrol/ssl";
			}
			return "./ssl";
		}

#ifdef WITH_OPENSSL
		void EnsureDirectoryPath(const std::string& dir)
		{
			std::string cur;
			for (size_t i = 0; i < dir.size(); ++i)
			{
				cur.push_back(dir[i]);
				if (dir[i] == '/' && cur.size() > 1)
				{
					mkdir(cur.c_str(), 0755);
				}
			}
			if (!cur.empty())
			{
				mkdir(cur.c_str(), 0755);
			}
		}
#endif
	}

	WebServer::WebServer(Manager& manager,
		const std::string& webserveraddress,
		const unsigned short port,
		const unsigned short httpsPort,
		const bool httpsEnabledInit,
		const std::string& tlsCertPath,
		const std::string& tlsKeyPath,
		const std::string& tlsCaCertPath)
	:	ControlInterface(ControlTypeWebServer),
		Network::TcpServer(webserveraddress, port, "WebServer"),
		logger(Logger::Logger::GetLogger("WebServer")),
		lastClientID(0),
		manager(manager),
		webserverAddress(webserveraddress),
		httpsPort(httpsPort),
		httpsEnabledInit(httpsEnabledInit),
		tlsCertPath(tlsCertPath),
		tlsKeyPath(tlsKeyPath),
		tlsCaCertPath(tlsCaCertPath),
		httpsActive(false),
#ifdef WITH_OPENSSL
		sslCtx(nullptr),
		httpsListener(nullptr),
#endif
		stopping(false),
		updateID(1),
		updateAvailable(false)
	{
		if (this->tlsCertPath.empty() && this->tlsKeyPath.empty())
		{
			const std::string sslDir = GetDefaultSslDir();
			this->tlsCertPath = sslDir + "/railcontrol.crt";
			this->tlsKeyPath = sslDir + "/railcontrol.key";
			if (this->tlsCaCertPath.empty())
			{
				this->tlsCaCertPath = sslDir + "/railcontrol-ca.crt";
			}
		}
		else if (this->tlsCaCertPath.empty() && !this->tlsCertPath.empty())
		{
			const size_t slash = this->tlsCertPath.find_last_of('/');
			const std::string dir = (slash != std::string::npos) ? this->tlsCertPath.substr(0, slash) : ".";
			const std::string candidate = dir + "/railcontrol-ca.crt";
			this->tlsCaCertPath = FileExistsNonEmpty(candidate) ? candidate : this->tlsCertPath;
		}

		AddUpdate(Languages::TextRailControlStarted);

		LogBrowserInfo(webserveraddress, port);
		// Update check against upstream railcontrol.org disabled for custom fork builds
		updateAvailable = false;
	}

	WebServer::~WebServer()
	{
#ifdef WITH_OPENSSL
		{
			std::lock_guard<std::mutex> guard(httpsMutex);
			StopHttpsLocked();
		}
#endif
		// delete all client memory
		std::lock_guard<std::mutex> guard(clientsMutex);
		while (clients.size())
		{
			WebClient* client = clients.back();
			clients.pop_back();
			delete client;
		}
		logger->Info(Languages::TextWebServerStopped);
	}

	void WebServer::Start()
	{
		StartTcpServer();
		logger->Info(Languages::TextWebServerStarted);
		if (httpsEnabledInit)
		{
			std::string err;
			if (!SetHttpsEnabled(true, err))
			{
				logger->Info("HTTPS startup failed: " + err);
			}
		}
	}

	void WebServer::Stop()
	{
		stopping = true;
		AddUpdate(Languages::TextShutdownRailControl);
		updateCv.notify_all();
#ifdef WITH_OPENSSL
		{
			std::lock_guard<std::mutex> guard(httpsMutex);
			StopHttpsLocked();
		}
#endif
		TerminateTcpServer();
		// stopping all clients: the update clients send the remaining updates (including the shutdown message),
		// the other clients are woken up immediately
		std::lock_guard<std::mutex> guard(clientsMutex);
		for (WebClient* client : clients)
		{
			client->Stop();
		}
	}

	bool WebServer::IsHttpsSupported() const
	{
#ifdef WITH_OPENSSL
		return true;
#else
		return false;
#endif
	}

	bool WebServer::IsHttpsEnabled() const
	{
		return httpsActive.load();
	}

	std::string WebServer::GetTlsCaCertPath() const
	{
		std::lock_guard<std::mutex> guard(httpsMutex);
		if (FileExistsNonEmpty(tlsCaCertPath)) return tlsCaCertPath;
		if (FileExistsNonEmpty(tlsCertPath)) return tlsCertPath;
		return "";
	}

	bool WebServer::HasTlsCaCert() const
	{
		return !GetTlsCaCertPath().empty();
	}

#ifdef WITH_OPENSSL
	bool WebServer::EnsureTlsCertificatesLocked(std::string& errorOut)
	{
		if (FileExistsNonEmpty(tlsCertPath) && FileExistsNonEmpty(tlsKeyPath))
		{
			return true;
		}
		const size_t slash = tlsCertPath.find_last_of('/');
		const std::string dir = (slash != std::string::npos) ? tlsCertPath.substr(0, slash) : ".";
		EnsureDirectoryPath(dir);

		const std::string caKeyPath = dir + "/railcontrol-ca.key";
		const std::string caCertPath = tlsCaCertPath.empty() ? (dir + "/railcontrol-ca.crt") : tlsCaCertPath;
		const std::string csrPath = dir + "/railcontrol.csr";
		const std::string extPath = dir + "/railcontrol.ext";

		// Collect SANs (localhost, hostname, 127.0.0.1, all local IPv4 addresses)
		std::vector<std::string> sanDns;
		std::vector<std::string> sanIp;
		sanDns.push_back("localhost");
		char hostBuf[256] = {0};
		if (gethostname(hostBuf, sizeof(hostBuf) - 1) == 0 && hostBuf[0] != '\0')
		{
			const std::string hn(hostBuf);
			if (hn != "localhost")
			{
				sanDns.push_back(hn);
				if (hn.find('.') == std::string::npos)
				{
					sanDns.push_back(hn + ".local");
				}
			}
		}
		sanIp.push_back("127.0.0.1");
		struct ifaddrs* ifaList = nullptr;
		if (getifaddrs(&ifaList) == 0 && ifaList != nullptr)
		{
			for (struct ifaddrs* ifa = ifaList; ifa != nullptr; ifa = ifa->ifa_next)
			{
				if (!ifa->ifa_addr || ifa->ifa_addr->sa_family != AF_INET) continue;
				char ipBuf[INET_ADDRSTRLEN] = {0};
				if (inet_ntop(AF_INET, &reinterpret_cast<struct sockaddr_in*>(ifa->ifa_addr)->sin_addr, ipBuf, sizeof(ipBuf)))
				{
					const std::string ip(ipBuf);
					if (ip != "0.0.0.0" && ip.rfind("127.", 0) != 0 && ip.rfind("169.254.", 0) != 0)
					{
						if (std::find(sanIp.begin(), sanIp.end(), ip) == sanIp.end())
						{
							sanIp.push_back(ip);
						}
					}
				}
			}
			freeifaddrs(ifaList);
		}

		// 1. Generate local Root CA if missing
		if (!FileExistsNonEmpty(caCertPath) || !FileExistsNonEmpty(caKeyPath))
		{
			const std::string cmdCa = "openssl req -x509 -newkey rsa:2048 -nodes -days 3650"
				" -keyout \"" + caKeyPath + "\""
				" -out \"" + caCertPath + "\""
				" -subj \"/CN=RailControl Local CA/O=RailControl\""
				" -addext \"basicConstraints=critical,CA:TRUE\" >/dev/null 2>&1";
			if (std::system(cmdCa.c_str()) != 0 || !FileExistsNonEmpty(caCertPath))
			{
				errorOut = "Could not generate CA certificate (is openssl installed?)";
				return false;
			}
			chmod(caKeyPath.c_str(), 0600);
		}

		// 2. Write SAN extension file
		{
			std::ofstream extOut(extPath.c_str(), std::ios::trunc);
			if (!extOut.is_open())
			{
				errorOut = "Could not write TLS extension file: " + extPath;
				return false;
			}
			extOut << "basicConstraints=CA:FALSE\n"
				<< "keyUsage=digitalSignature,keyEncipherment\n"
				<< "extendedKeyUsage=serverAuth\n"
				<< "subjectAltName=";
			bool first = true;
			for (const std::string& d : sanDns)
			{
				if (!first) extOut << ",";
				extOut << "DNS:" << d;
				first = false;
			}
			for (const std::string& ip : sanIp)
			{
				if (!first) extOut << ",";
				extOut << "IP:" << ip;
				first = false;
			}
			extOut << "\n";
		}

		// 3. Generate server key + CSR + signed server cert
		const std::string cmdSrv = "openssl req -newkey rsa:2048 -nodes"
			" -keyout \"" + tlsKeyPath + "\""
			" -out \"" + csrPath + "\""
			" -subj \"/CN=RailControl/O=RailControl\" >/dev/null 2>&1"
			" && openssl x509 -req -in \"" + csrPath + "\""
			" -CA \"" + caCertPath + "\" -CAkey \"" + caKeyPath + "\" -CAcreateserial"
			" -out \"" + tlsCertPath + "\" -days 825 -sha256"
			" -extfile \"" + extPath + "\" >/dev/null 2>&1";
		const int rc = std::system(cmdSrv.c_str());
		std::remove(csrPath.c_str());
		std::remove(extPath.c_str());
		if (rc != 0 || !FileExistsNonEmpty(tlsCertPath) || !FileExistsNonEmpty(tlsKeyPath))
		{
			errorOut = "Could not generate server TLS certificate";
			return false;
		}
		chmod(tlsKeyPath.c_str(), 0600);
		tlsCaCertPath = caCertPath;
		return true;
	}

	bool WebServer::StartHttpsLocked(std::string& errorOut)
	{
		if (httpsActive.load() && httpsListener != nullptr && sslCtx != nullptr)
		{
			return true;
		}
		if (!EnsureTlsCertificatesLocked(errorOut))
		{
			return false;
		}
		SSL_CTX* ctx = SSL_CTX_new(TLS_server_method());
		if (ctx == nullptr)
		{
			errorOut = "SSL_CTX_new failed";
			return false;
		}
		SSL_CTX_set_min_proto_version(ctx, TLS1_2_VERSION);
		if (SSL_CTX_use_certificate_chain_file(ctx, tlsCertPath.c_str()) != 1)
		{
			SSL_CTX_free(ctx);
			errorOut = "Failed to load TLS certificate: " + tlsCertPath;
			return false;
		}
		if (SSL_CTX_use_PrivateKey_file(ctx, tlsKeyPath.c_str(), SSL_FILETYPE_PEM) != 1)
		{
			SSL_CTX_free(ctx);
			errorOut = "Failed to load TLS private key: " + tlsKeyPath;
			return false;
		}
		if (SSL_CTX_check_private_key(ctx) != 1)
		{
			SSL_CTX_free(ctx);
			errorOut = "TLS certificate and private key do not match";
			return false;
		}
		sslCtx = ctx;
		httpsListener = new HttpsListener(*this, webserverAddress, httpsPort);
		httpsListener->Start();
		httpsActive.store(true);
		logger->Info("HTTPS server started on port " + to_string(httpsPort));
		return true;
	}

	void WebServer::StopHttpsLocked()
	{
		httpsActive.store(false);
		if (httpsListener != nullptr)
		{
			httpsListener->Stop();
			delete httpsListener;
			httpsListener = nullptr;
			logger->Info("HTTPS server stopped");
		}
		if (sslCtx != nullptr)
		{
			SSL_CTX_free(sslCtx);
			sslCtx = nullptr;
		}
	}
#endif

	bool WebServer::SetHttpsEnabled(const bool enable, std::string& errorOut)
	{
#ifdef WITH_OPENSSL
		std::lock_guard<std::mutex> guard(httpsMutex);
		if (enable)
		{
			if (!StartHttpsLocked(errorOut))
			{
				return false;
			}
			manager.SaveHttpsEnabled(true);
			return true;
		}
		StopHttpsLocked();
		manager.SaveHttpsEnabled(false);
		return true;
#else
		(void)enable;
		errorOut = "RailControl was built without OpenSSL support";
		return false;
#endif
	}

	void WebServer::LogBrowserInfo(const std::string& webserveraddress, const unsigned short port)
	{
		static const string Http("http://");
		static const string Indent("\n   ");
		const string Port(to_string(port));

		const string localhostUrl(Http + "localhost:" + Port + "/");
		const string localhostInfo(Indent + localhostUrl);
		string ipv4Info;
		string ipv6Info;

		// only URLs that do not belong to localhost are offered for the QR code
		browserUrls.clear();

		struct ifaddrs* ifAddrStruct = nullptr;
		struct ifaddrs* ifa = nullptr;
		getifaddrs(&ifAddrStruct);

		if (webserveraddress.compare("localhost") != 0)
		{
			for (ifa = ifAddrStruct; ifa != nullptr; ifa = ifa->ifa_next)
			{
				if (!ifa->ifa_addr)
				{
					continue;
				}
				if (ifa->ifa_addr->sa_family == AF_INET)
				{
					// is a valid IP4 Address
					void* tmpAddrPtr = &((struct sockaddr_in*) ifa->ifa_addr)->sin_addr;
					char addressBuffer[INET_ADDRSTRLEN];
					inet_ntop(AF_INET, tmpAddrPtr, addressBuffer, INET_ADDRSTRLEN);
					string address(addressBuffer);
					if (address.compare("0.0.0.0") == 0)
					{
						continue;
					}
					if (address.substr(0, 8).compare("169.254.") == 0)
					{
						continue;
					}
					const string url(Http + addressBuffer + ":" + Port + "/");
					ipv4Info += Indent + url;
					// loopback addresses (127.0.0.0/8) belong to localhost
					if (address.substr(0, 4).compare("127.") != 0)
					{
						browserUrls[url] = url;
					}
				}
				else if (ifa->ifa_addr->sa_family == AF_INET6)
				{
					// is a valid IP6 Address
					const struct in6_addr* addr6 = &((struct sockaddr_in6*) ifa->ifa_addr)->sin6_addr;
					char addressBuffer[INET6_ADDRSTRLEN];
					inet_ntop(AF_INET6, addr6, addressBuffer, INET6_ADDRSTRLEN);
					const string url(Http + "[" + addressBuffer + "]:" + Port + "/");
					ipv6Info += Indent + url;
					// loopback address (::1) belongs to localhost
					if (!IN6_IS_ADDR_LOOPBACK(addr6))
					{
						browserUrls[url] = url;
					}
				}
			}
		}

		if (ifAddrStruct != NULL)
		{
			freeifaddrs(ifAddrStruct);
		}

		logger->Info(Languages::TextBrowserInfo, localhostInfo, ipv4Info, ipv6Info);
	}

	void WebServer::Work(Network::TcpConnection* connection)
	{
		std::lock_guard<std::mutex> guard(clientsMutex);
		clients.push_back(new WebClient(++lastClientID, connection, *this, manager));

		// clean up unused clients
		for (auto iterator = clients.begin(); iterator != clients.end();)
		{
			WebClient* client = *iterator;
			if (client->IsTerminated())
			{
				iterator = clients.erase(iterator);
				delete client;
			}
			else
			{
				++iterator;
			}
		}
	}

	void WebServer::WorkTls(Network::TcpConnection* connection)
	{
#ifdef WITH_OPENSSL
		SSL_CTX* ctx = nullptr;
		{
			std::lock_guard<std::mutex> guard(httpsMutex);
			ctx = sslCtx;
		}
		if (ctx == nullptr)
		{
			delete connection;
			return;
		}
		std::lock_guard<std::mutex> guard(clientsMutex);
		clients.push_back(new WebClient(++lastClientID, connection, *this, manager, ctx));

		for (auto iterator = clients.begin(); iterator != clients.end();)
		{
			WebClient* client = *iterator;
			if (client->IsTerminated())
			{
				iterator = clients.erase(iterator);
				delete client;
			}
			else
			{
				++iterator;
			}
		}
#else
		delete connection;
#endif
	}

	void WebServer::Booster(__attribute__((unused)) const ControlType controlType, const BoosterState status)
	{
		if (status)
		{
			AddUpdate("booster;on=true", Languages::TextTurningBoosterOn);
		}
		else
		{
			AddUpdate("booster;on=false", Languages::TextTurningBoosterOff);
		}
	}

	void WebServer::GlobalMute(__attribute__((unused)) const ControlType controlType, const bool mute)
	{
		AddUpdate(mute ? "globalmute;on=true" : "globalmute;on=false", Languages::TextLocoFunctionIconNoSound);
	}

	void WebServer::LocoBaseSpeed(__attribute__((unused)) const ControlType controlType,
		__attribute__((unused)) const ControlID controlID,
		const LocoID locoID,
		const LocoType locoType,
		__attribute__((unused)) const Protocol protocol,
		__attribute__((unused)) const Address address,
		__attribute__((unused)) const Address serverAddress,
		const string& name,
		const Speed speed)
	{
		const LocoID locoIDwithPrefix = LocoIDWithPrefix(locoID, locoType);
		string command = "locospeed;loco=" + to_string(locoIDwithPrefix) + ";speed=" + to_string(speed);
		AddUpdate(command, Languages::TextLocoSpeedIs, name, speed);
	}

	void WebServer::LocoBaseOrientation(__attribute__((unused)) const ControlType controlType,
		__attribute__((unused)) const ControlID controlID,
		const LocoID locoID,
		const LocoType locoType,
		__attribute__((unused)) const Protocol protocol,
		__attribute__((unused)) const Address address,
		__attribute__((unused)) const Address serverAddress,
		const string& name,
		const Orientation orientation)

	{
		const LocoID locoIDwithPrefix = LocoIDWithPrefix(locoID, locoType);
		const string command("locoorientation;loco=" + to_string(locoIDwithPrefix) + ";orientation=" + (orientation ? "true" : "false"));
		AddUpdate(command, orientation ? Languages::TextLocoDirectionOfTravelIsRight : Languages::TextLocoDirectionOfTravelIsLeft, name);
	}

	void WebServer::LocoBaseFunctionState(__attribute__((unused)) const ControlType controlType,
		__attribute__((unused)) const ControlID controlID,
		const LocoID locoID,
		const LocoType locoType,
		__attribute__((unused)) const Protocol protocol,
		__attribute__((unused)) const Address address,
		__attribute__((unused)) const Address serverAddress,
		const string& name,
		const LocoFunctionNr function,
		const LocoFunctionState state)
	{
		const bool stateBool = (state != DataModel::LocoFunctionStateOff);
		const LocoID locoIDwithPrefix = LocoIDWithPrefix(locoID, locoType);
		const string command("locofunction;loco=" + to_string(locoIDwithPrefix) + ";function=" + to_string(function) + ";on=" + (stateBool ? "true" : "false"));
		AddUpdate(command, stateBool ? Languages::TextLocoFunctionIsOn : Languages::TextLocoFunctionIsOff, name, function);
	}

	void WebServer::AccessoryState(__attribute__((unused)) const ControlType controlType, const DataModel::Accessory* accessory)
	{
		const DataModel::AccessoryState state = accessory->GetAccessoryState();
		const string command("accessory;accessory=" + to_string(accessory->GetID()) + ";state=" + (state ? "green" : "red"));
		AddUpdate(command, state ? Languages::TextAccessoryStateIsGreen : Languages::TextAccessoryStateIsRed, accessory->GetName());
	}

	void WebServer::AccessorySettings(const AccessoryID accessoryID,
		const std::string& name,
		const DataModel::LayoutItem::LayoutPosition posZ,
		__attribute__((unused)) const std::string& matchkey)
	{
		const string command("accessorysettings;accessory=" + to_string(accessoryID) + ";layer=" + to_string(posZ));
		AddUpdate(command, Languages::TextAccessoryUpdated, name);
	}

	void WebServer::AccessoryDelete(const AccessoryID accessoryID,
		const std::string& name,
		__attribute__((unused)) const std::string& matchkey)
	{
		const string command("accessorydelete;accessory=" + to_string(accessoryID));
		AddUpdate(command, Languages::TextAccessoryDeleted, name);
	}

	void WebServer::FeedbackState(const std::string& name, const FeedbackID feedbackID, const DataModel::Feedback::FeedbackState state)
	{
		const string command("feedback;feedback=" + to_string(feedbackID) + ";state=" + (state ? "on" : "off"));
		AddUpdate(command, state ? Languages::TextFeedbackStateIsOn : Languages::TextFeedbackStateIsOff, name);
	}

	void WebServer::FeedbackSettings(const FeedbackID feedbackID,
		const std::string& name,
		const DataModel::LayoutItem::LayoutPosition posZ)
	{
		const string command("feedbacksettings;feedback=" + to_string(feedbackID) + ";layer=" + to_string(posZ));
		AddUpdate(command, Languages::TextFeedbackUpdated, name);
	}

	void WebServer::FeedbackDelete(const FeedbackID feedbackID, const std::string& name)
	{
		const string command("feedbackdelete;feedback=" + to_string(feedbackID));
		AddUpdate(command, Languages::TextFeedbackDeleted, name);
	}

	void WebServer::RouteSettings(const RouteID routeID,
		const std::string& name,
		const DataModel::LayoutItem::LayoutPosition posZ)
	{
		const string command("routesettings;route=" + to_string(routeID) + ";layer=" + to_string(posZ));
		AddUpdate(command, Languages::TextRouteUpdated, name);
	}

	void WebServer::RouteDelete(const RouteID routeID, const std::string& name)
	{
		const string command("routedelete;route=" + to_string(routeID));
		AddUpdate(command, Languages::TextRouteDeleted, name);
	}

	void WebServer::SwitchState(__attribute__((unused)) const ControlType controlType, const DataModel::Switch* mySwitch)
	{
		const DataModel::AccessoryState state = mySwitch->GetAccessoryState();
		string command("switch;switch=" + to_string(mySwitch->GetID()) + ";state=");
		Languages::TextSelector text;
		switch (state)
		{
			case DataModel::AccessoryState::SwitchStateTurnout:
				command += "turnout";
				text = Languages::TextSwitchStateIsTurnout;
				break;

			case DataModel::AccessoryState::SwitchStateThird:
				command += "third";
				text = Languages::TextSwitchStateIsThird;
				break;

			case DataModel::AccessoryState::SwitchStateStraight:
			default:
				command += "straight";
				text = Languages::TextSwitchStateIsStraight;
				break;
		}
		AddUpdate(command, text, mySwitch->GetName());
	}

	void WebServer::SwitchSettings(const SwitchID switchID,
		const std::string& name,
		const DataModel::LayoutItem::LayoutPosition posZ,
		__attribute__((unused)) const std::string& matchKey)
	{
		const string command("switchsettings;switch=" + to_string(switchID) + ";layer=" + to_string(posZ));
		AddUpdate(command, Languages::TextSwitchUpdated, name);
	}

	void WebServer::SwitchDelete(const SwitchID switchID,
		const std::string& name,
		__attribute__((unused)) const std::string& matchkey)
	{
		const string command("switchdelete;switch=" + to_string(switchID));
		AddUpdate(command, Languages::TextSwitchDeleted, name);
	}

	void WebServer::TrackState(const DataModel::Track* track)
	{
		const LocoConfig locoConfig = manager.GetLocoBase(track->GetMainLocoBaseDelayed());
		const bool reserved = locoConfig.GetType() != LocoTypeNone;
		const string& trackName = track->GetMainName();
		const string& locoName = locoConfig.GetName();
		const string toolTip = trackName + (locoConfig.IsValid() ? " (" + locoName + " " + ProtocolSymbols[locoConfig.GetProtocol()] + "/" + to_string(locoConfig.GetAddress()) + ")" : "");
		const bool occupied = track->GetMainStateDelayed() == DataModel::Feedback::FeedbackStateOccupied;
		const bool blocked = track->GetMainBlocked();
		const Orientation orientation = track->GetMainLocoOrientation();
		const string occupiedText = (occupied ? "true" : "false");
		const string blockedText = (blocked ? "true" : "false");
		const string reservedText = (reserved ? "true" : "false");
		const string orientationText = (orientation ? "true" : "false");
		const string command("trackstate;track="
			+ to_string(track->GetID())
			+ ";occupied=" + occupiedText
			+ ";reserved=" + reservedText
			+ ";blocked=" + blockedText
			+ ";orientation=" + orientationText
			+ ";loconame=" + locoName
			+ ";tooltip=" + toolTip);

		// signals assigned to this track are highlighted the same way as the track
		const string signalStateArguments = ";occupied=" + occupiedText
			+ ";reserved=" + reservedText
			+ ";blocked=" + blockedText
			+ ";orientation=" + orientationText;
		for (const DataModel::Relation* const signalRelation : track->GetSignals())
		{
			AddUpdate("trackstate;signal=" + to_string(signalRelation->ObjectID2()) + signalStateArguments);
		}

		if (track->GetMain())
		{
			AddUpdate(command);
		}
		else if (blocked)
		{
			if (reserved)
			{
				AddUpdate(command, Languages::TextTrackStatusIsBlockedAndReserved, trackName, locoName);
			}
			else if (occupied)
			{
				AddUpdate(command, Languages::TextTrackStatusIsBlockedAndOccupied, trackName);
			}
			else
			{
				AddUpdate(command, Languages::TextTrackStatusIsBlocked, trackName);
			}
		}
		else
		{
			if (reserved)
			{
				AddUpdate(command, Languages::TextTrackStatusIsReserved, trackName, locoName);;
			}
			else if (occupied)
			{
				AddUpdate(command, Languages::TextTrackStatusIsOccupied, trackName);
			}
			else
			{
				AddUpdate(command, Languages::TextTrackStatusIsFree, trackName);
			}
		}
	}

	void WebServer::TrackSettings(const TrackID trackID,
		const std::string& name,
		const DataModel::LayoutItem::LayoutPosition posZ)
	{
		const string command("tracksettings;track=" + to_string(trackID) + ";layer=" + to_string(posZ));
		AddUpdate(command, Languages::TextTrackUpdated, name);
	}

	void WebServer::TrackDelete(const TrackID trackID, const std::string& name)
	{
		const string command("trackdelete;track=" + to_string(trackID));
		AddUpdate(command, Languages::TextTrackDeleted, name);
	}

	void WebServer::SignalState(__attribute__((unused)) const ControlType controlType, const DataModel::Signal* signal)
	{
		const DataModel::AccessoryState state = signal->GetAccessoryState();
		string stateText;
		Languages::TextSelector text;
		switch(state)
		{
			case DataModel::SignalStateStop:
			default:
				stateText = "stop";
				text = Languages::TextSignalStateIsStop;
				break;

			case DataModel::SignalStateClear:
				stateText = "clear";
				text = Languages::TextSignalStateIsClear;
				break;

			case DataModel::SignalStateAspect2:
				stateText = "aspect2";
				text = Languages::TextSignalStateIsAspect2;
				break;

			case DataModel::SignalStateAspect3:
				stateText = "aspect3";
				text = Languages::TextSignalStateIsAspect3;
				break;

			case DataModel::SignalStateAspect4:
				stateText = "aspect4";
				text = Languages::TextSignalStateIsAspect4;
				break;

			case DataModel::SignalStateAspect5:
				stateText = "aspect5";
				text = Languages::TextSignalStateIsAspect5;
				break;

			case DataModel::SignalStateAspect6:
				stateText = "aspect6";
				text = Languages::TextSignalStateIsAspect6;
				break;

			case DataModel::SignalStateAspect7:
				stateText = "aspect7";
				text = Languages::TextSignalStateIsAspect7;
				break;

			case DataModel::SignalStateAspect8:
				stateText = "aspect8";
				text = Languages::TextSignalStateIsAspect8;
				break;

			case DataModel::SignalStateAspect9:
				stateText = "aspect9";
				text = Languages::TextSignalStateIsAspect9;
				break;

			case DataModel::SignalStateAspect10:
				stateText = "aspect10";
				text = Languages::TextSignalStateIsAspect10;
				break;

			case DataModel::SignalStateDark:
				stateText = "dark";
				text = Languages::TextSignalStateIsDark;
				break;

			case DataModel::SignalStateStopExpected:
				stateText = "stopexpected";
				text = Languages::TextSignalStateIsStopExpected;
				break;

			case DataModel::SignalStateClearExpected:
				stateText = "clearexpected";
				text = Languages::TextSignalStateIsClearExpected;
				break;

			case DataModel::SignalStateAspect2Expected:
				stateText = "aspect2expected";
				text = Languages::TextSignalStateIsAspect2Expected;
				break;

			case DataModel::SignalStateAspect3Expected:
				stateText = "aspect3expected";
				text = Languages::TextSignalStateIsAspect3Expected;
				break;

			case DataModel::SignalStateAspect4Expected:
				stateText = "aspect4expected";
				text = Languages::TextSignalStateIsAspect4Expected;
				break;

			case DataModel::SignalStateAspect5Expected:
				stateText = "aspect5expected";
				text = Languages::TextSignalStateIsAspect5Expected;
				break;

			case DataModel::SignalStateAspect6Expected:
				stateText = "aspect6expected";
				text = Languages::TextSignalStateIsAspect6Expected;
				break;

			case DataModel::SignalStateAspect7Expected:
				stateText = "aspect7expected";
				text = Languages::TextSignalStateIsAspect7Expected;
				break;

			case DataModel::SignalStateAspect8Expected:
				stateText = "aspect8expected";
				text = Languages::TextSignalStateIsAspect8Expected;
				break;

			case DataModel::SignalStateAspect9Expected:
				stateText = "aspect9expected";
				text = Languages::TextSignalStateIsAspect9Expected;
				break;

			case DataModel::SignalStateAspect10Expected:
				stateText = "aspect10expected";
				text = Languages::TextSignalStateIsAspect10Expected;
				break;
		}
		const string signalIdText(to_string(signal->GetID()));
		const string command("signal;signal=" + signalIdText + ";state=" + stateText);
		AddUpdate(command, text, signal->GetName());
	}

	void WebServer::SignalSettings(const SignalID signalID,
		const std::string& name,
		const DataModel::LayoutItem::LayoutPosition posZ,
		__attribute__((unused)) const std::string& matchKey)
	{
		const string command("signalsettings;signal=" + to_string(signalID) + ";layer=" + to_string(posZ));
		AddUpdate(command, Languages::TextSignalUpdated, name);
	}

	void WebServer::SignalDelete(const SignalID signalID,
		const std::string& name,
		__attribute__((unused)) const std::string& matchkey)
	{
		const string command("signaldelete;signal=" + to_string(signalID));
		AddUpdate(command, Languages::TextSignalDeleted, name);
	}

	void WebServer::ClusterSettings(const ClusterID clusterID, const std::string& name)
	{
		const string command("clustersettings;cluster=" + to_string(clusterID));
		AddUpdate(command, Languages::TextClusterUpdated, name);
	}

	void WebServer::ClusterDelete(const ClusterID clusterID, const std::string& name)
	{
		const string command("clusterdelete;cluster=" + to_string(clusterID));
		AddUpdate(command, Languages::TextClusterDeleted, name);
	}

	void WebServer::TextSettings(const TextID textID,
		const std::string& name,
		const DataModel::LayoutItem::LayoutPosition posZ)
	{
		const string command("textsettings;text=" + to_string(textID) + ";layer=" + to_string(posZ));
		AddUpdate(command, Languages::TextTextUpdated, name);
	}

	void WebServer::TextDelete(const TextID textID, const std::string& name)
	{
		const string command("textdelete;text=" + to_string(textID));
		AddUpdate(command, Languages::TextTextDeleted, name);
	}

	void WebServer::CounterSettings(const CounterID counterID,
		const std::string& name,
		const DataModel::LayoutItem::LayoutPosition posZ)
	{
		const string command("countersettings;counter=" + to_string(counterID) + ";layer=" + to_string(posZ));
		AddUpdate(command, Languages::TextCounterUpdated, name);
	}

	void WebServer::CounterDelete(const CounterID counterID, const std::string& name)
	{
		const string command("counterdelete;counter=" + to_string(counterID));
		AddUpdate(command, Languages::TextCounterDeleted, name);
	}

	void WebServer::CounterState(const DataModel::Counter* const counter)
	{
		const string command("counterstate;counter=" + to_string(counter->GetID()) + ";count=" + to_string(counter->GetCounter()));
		AddUpdate(command, Languages::TextCounterUpdated, counter->GetName());
	}

	void WebServer::LocoBaseRelease(const ObjectIdentifier& locoIdentifier,
		const string& locoName)
	{
		const string command("locorelease;loco=" + string(locoIdentifier));
		AddUpdate(command, Languages::TextLocoIsReleased, locoName);
	}

	void WebServer::RouteRelease(const RouteID routeID)
	{
		const string command("routeRelease;route=" + to_string(routeID));
		AddUpdate(command, Languages::TextRouteIsReleased, manager.GetRouteName(routeID));
	}

	void WebServer::LocoBaseDestinationReached(const ObjectIdentifier& locoIdentifier,
		const string& locoName,
		const RouteID routeID,
		const string& routeName,
		const TrackID trackID,
		const string& trackName)
	{
		const string command("locoDestinationReached;loco=" + string(locoIdentifier)
			+ ";route=" + to_string(routeID)
			+ ";track=" + to_string(trackID));
		AddUpdate(command, Languages::TextLocoHasReachedDestination, locoName, trackName, routeName);
	}

	void WebServer::LocoBaseStart(const ObjectIdentifier& locoIdentifier,
		const string& locoName)
	{
		const string command("locoStart;loco=" + string(locoIdentifier));
		AddUpdate(command, Languages::TextLocoIsInAutoMode, locoName);
	}

	void WebServer::LocoBaseStop(const ObjectIdentifier& locoIdentifier,
		const string& locoName)
	{
		const string command("locoStop;loco=" + string(locoIdentifier));
		AddUpdate(command, Languages::TextLocoIsInManualMode, locoName);
	}

	void WebServer::LocoSettings(const LocoID locoID,
		const std::string& locoName,
		__attribute__((unused)) const std::string& matchKey)
	{
		const string command("locosettings;loco=" + to_string(locoID));
		AddUpdate(command, Languages::TextLocoUpdated, locoName);
	}

	void WebServer::LocoDelete(const LocoID locoID,
		const std::string& locoName,
		__attribute__((unused)) const std::string& matchkey)
	{
		const string command("locodelete;loco=" + to_string(locoID));
		AddUpdate(command, Languages::TextLocoDeleted, locoName);
	}

	void WebServer::MultipleUnitSettings(const MultipleUnitID multipleUnitID,
		const std::string& multipleUnitName,
		__attribute__((unused)) const std::string& matchKey)
	{
		const string command("multipleunitsettings;loco=" + to_string(multipleUnitID));
		AddUpdate(command, Languages::TextLocoUpdated, multipleUnitName);
	}

	void WebServer::MultipleUnitDelete(const MultipleUnitID multipleUnitID,
		const std::string& multipleUnitName,
		__attribute__((unused)) const std::string& matchkey)
	{
		const string command("multipleunitdelete;loco=" + to_string(multipleUnitID));
		AddUpdate(command, Languages::TextLocoDeleted, multipleUnitName);
	}

	void WebServer::LayerSettings(const LayerID layerID, const std::string& name)
	{
		const string command("layersettings;layer=" + to_string(layerID));
		AddUpdate(command, Languages::TextLayerUpdated, name);
	}

	void WebServer::LayerDelete(const LayerID layerID, const std::string& name)
	{
		const string command("layerdelete;layer=" + to_string(layerID));
		AddUpdate(command, Languages::TextLayerDeleted, name);
	}

	void WebServer::ProgramValue(const CvNumber cv, const CvValue value)
	{
		const string command("cvvalue;cv=" + to_string(cv) + ";value=" + to_string(value));
		AddUpdate(command, Languages::TextProgramReadValue, static_cast<int>(cv), static_cast<int>(value));
	}

	void WebServer::DecoderDataMfx(const Hardware::Protocols::DecoderDataMfx& decoderDataMfx)
	{
		string name = Utils::Utils::UrlEncode(decoderDataMfx.name);
		Utils::Utils::ReplaceString(name, ";", "%3B");
		Utils::Utils::ReplaceString(name, "\r", "%0D");
		Utils::Utils::ReplaceString(name, "\n", "%0A");

		string manufacturer;
		switch (decoderDataMfx.manufacturer)
		{
			case DccHardwareManufacturerTrix:
				manufacturer = "Märklin/Trix";
				break;

			case DccHardwareManufacturerESU:
				manufacturer = "ESU";
				break;

			default:
				manufacturer = Languages::GetText(Languages::TextUnknown);
				manufacturer += " (" + to_string(decoderDataMfx.manufacturer) + ")";
				break;
		}
		manufacturer = Utils::Utils::UrlEncode(manufacturer);
		Utils::Utils::ReplaceString(manufacturer, ";", "%3B");

		const string command("decoderdatamfx;address=" + to_string(decoderDataMfx.sid)
			+ ";manufacturer=" + manufacturer
			+ ";product=" + to_string(decoderDataMfx.product)
			+ ";name=" + name);
		AddUpdate(command, Languages::TextDecoderDataMfxReceived, decoderDataMfx.sid, decoderDataMfx.name);
	}

	void WebServer::AddUpdateInternal(const string& data)
	{
		{
			std::lock_guard<std::mutex> lock(updateMutex);
			updates[updateID] = data;
			++updateID;
			updates.erase(updateID - MaxUpdates);
		}
		updateCv.notify_all();
	}

	bool WebServer::NextUpdate(unsigned int& updateIDClient, string& s)
	{
		std::lock_guard<std::mutex> lock(updateMutex);

		if (updateIDClient + MaxUpdates <= updateID)
		{
			updateIDClient = updateID - MaxUpdates + 1;
		}

		if (updates.count(updateIDClient) == 1)
		{
			s = updates.at(updateIDClient);
			return true;
		}

		return false;
	}

	bool WebServer::WaitForNextUpdate(unsigned int& updateIDClient, string& s, const volatile std::atomic<bool>& clientRun)
	{
		std::unique_lock<std::mutex> lock(updateMutex);
		if (updateIDClient >= updateID && clientRun && !stopping)
		{
			updateCv.wait_for(lock, std::chrono::milliseconds(500), [&]() {
				return !clientRun || stopping || (updateIDClient < updateID);
			});
		}

		if (updateIDClient + MaxUpdates <= updateID)
		{
			updateIDClient = updateID - MaxUpdates + 1;
		}

		if (updates.count(updateIDClient) == 1)
		{
			s = updates.at(updateIDClient);
			return true;
		}

		return false;
	}

}} // namespace Server::Web
