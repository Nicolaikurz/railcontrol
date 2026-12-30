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

#include <arpa/inet.h>
#include <sys/socket.h>   // shutdown
#include <unistd.h>   // close & TEMP_FAILURE_RETRY;

#include "Network/Select.h"
#include "Network/TcpConnection.h"
#include "Utils/Utils.h"

#ifdef WITH_OPENSSL
#include <openssl/ssl.h>
#include <openssl/err.h>
#endif

#ifndef MSG_NOSIGNAL
#define MSG_NOSIGNAL 0
#endif

namespace Network
{
	void TcpConnection::Terminate() const
	{
		std::lock_guard<std::mutex> guard(socketMutex);
		if (connected.exchange(false))
		{
#ifdef WITH_OPENSSL
			if (ssl != nullptr)
			{
				SSL_shutdown(ssl);
				SSL_free(ssl);
				ssl = nullptr;
			}
#endif
			close(connectionSocket);
		}
	}

#ifdef WITH_OPENSSL
	bool TcpConnection::EnableTlsServer(SSL_CTX* ctx) const
	{
		if (ctx == nullptr || connectionSocket == 0 || !connected)
		{
			return false;
		}
		SSL* s = SSL_new(ctx);
		if (s == nullptr)
		{
			return false;
		}
		SSL_set_fd(s, connectionSocket);
		struct timeval tv;
		tv.tv_sec = 5;
		tv.tv_usec = 0;
		setsockopt(connectionSocket, SOL_SOCKET, SO_RCVTIMEO, &tv, sizeof(tv));
		setsockopt(connectionSocket, SOL_SOCKET, SO_SNDTIMEO, &tv, sizeof(tv));
		const int ret = SSL_accept(s);
		tv.tv_sec = 0;
		tv.tv_usec = 0;
		setsockopt(connectionSocket, SOL_SOCKET, SO_RCVTIMEO, &tv, sizeof(tv));
		setsockopt(connectionSocket, SOL_SOCKET, SO_SNDTIMEO, &tv, sizeof(tv));
		if (ret != 1)
		{
			SSL_free(s);
			return false;
		}
		std::lock_guard<std::mutex> guard(socketMutex);
		if (!connected)
		{
			SSL_free(s);
			return false;
		}
		ssl = s;
		return true;
	}
#endif

	void TcpConnection::ShutdownReceive() const
	{
		std::lock_guard<std::mutex> guard(socketMutex);
		if ((connectionSocket == 0) || (!connected))
		{
			return;
		}
		shutdown(connectionSocket, SHUT_RD);
	}

	int TcpConnection::Send(const unsigned char* buffer, const size_t bufferLength, const int flags) const
	{
		if (connectionSocket == 0 || !connected)
		{
			errno = ENOTCONN;
			return -1;
		}
#ifdef WITH_OPENSSL
		if (ssl != nullptr)
		{
			size_t totalSent = 0;
			while (totalSent < bufferLength)
			{
				errno = 0;
				fd_set set;
				FD_ZERO(&set);
				FD_SET(connectionSocket, &set);
				struct timeval timeout;
				timeout.tv_sec = 5;
				timeout.tv_usec = 0;
				int sel = TEMP_FAILURE_RETRY(select(connectionSocket + 1, NULL, &set, NULL, &timeout));
				if (sel < 0)
				{
					return sel;
				}
				if (sel == 0)
				{
					Terminate();
					errno = ETIMEDOUT;
					return -1;
				}
				const int chunk = static_cast<int>(bufferLength - totalSent);
				const int written = SSL_write(ssl, buffer + totalSent, chunk);
				if (written > 0)
				{
					totalSent += static_cast<size_t>(written);
					continue;
				}
				const int err = SSL_get_error(ssl, written);
				if (err == SSL_ERROR_WANT_WRITE || err == SSL_ERROR_WANT_READ)
				{
					continue;
				}
				errno = ECONNRESET;
				Terminate();
				return -1;
			}
			return static_cast<int>(totalSent);
		}
#endif
		errno = 0;
		fd_set set;
		FD_ZERO(&set);
		FD_SET(connectionSocket, &set);
		struct timeval timeout;
		timeout.tv_sec = 5;
		timeout.tv_usec = 0;

		int ret = TEMP_FAILURE_RETRY(select(FD_SETSIZE, NULL, &set, NULL, &timeout));
		if (ret < 0)
		{
			return ret;
		}
		if (ret == 0)
		{
			// The other side has not read any data for a long time, the connection is dead.
			// Terminate it, so that further calls return immediately instead of waiting again.
			Terminate();
			errno = ETIMEDOUT;
			return -1;
		}
		ret = send(connectionSocket, buffer, bufferLength, flags | MSG_NOSIGNAL);
		if (ret <= 0)
		{
			errno = ECONNRESET;
			Terminate();
			return -1;
		}
		return ret;
	}

	int TcpConnection::Receive(unsigned char* buffer, const size_t bufferLength, const int flags) const
	{
		if (connectionSocket == 0 || connected == false)
		{
			errno = ENOTCONN;
			return -1;
		}
#ifdef WITH_OPENSSL
		if (ssl != nullptr)
		{
			errno = 0;
			if (SSL_pending(ssl) <= 0)
			{
				fd_set set;
				FD_ZERO(&set);
				FD_SET(connectionSocket, &set);
				struct timeval timeout;
				timeout.tv_sec = 1;
				timeout.tv_usec = 0;
				int sel = TEMP_FAILURE_RETRY(select(connectionSocket + 1, &set, NULL, NULL, &timeout));
				if (sel < 0)
				{
					return sel;
				}
				if (sel == 0)
				{
					errno = ETIMEDOUT;
					return -1;
				}
			}
			const int got = SSL_read(ssl, buffer, static_cast<int>(bufferLength));
			if (got > 0)
			{
				return got;
			}
			const int err = SSL_get_error(ssl, got);
			if (err == SSL_ERROR_WANT_READ || err == SSL_ERROR_WANT_WRITE)
			{
				errno = ETIMEDOUT;
				return -1;
			}
			errno = ECONNRESET;
			Terminate();
			return -1;
		}
#endif
		errno = 0;
		fd_set set;
		FD_ZERO(&set);
		FD_SET(connectionSocket, &set);
		struct timeval timeout;
		timeout.tv_sec = 1;
		timeout.tv_usec = 0;

		int ret = TEMP_FAILURE_RETRY(select(FD_SETSIZE, &set, NULL, NULL, &timeout));
		if (ret < 0)
		{
			return ret;
		}
		if (ret == 0)
		{
			errno = ETIMEDOUT;
			return -1;
		}
		ret = recv(connectionSocket, buffer, bufferLength, flags);
		if (ret <= 0)
		{
			errno = ECONNRESET;
			Terminate();
			return -1;
		}
		return ret;
	}

	bool TcpConnection::Receive(std::string& data, const size_t maxData, const int flags)
	{
		const size_t dataBufferSize = 1024;
		unsigned char dataBuffer[dataBufferSize];
		const size_t max = maxData > dataBufferSize ? dataBufferSize : maxData;
		ssize_t ret = Receive(dataBuffer, max, flags);
		if (ret <= 0)
		{
			return false;
		}
		data.append(reinterpret_cast<char*>(dataBuffer), ret);
		return true;
	}


	int TcpConnection::ReceiveExact(unsigned char* data, const size_t length, const int flags) const
	{
		int actualSize = 0;
		int endSize = length;
		while (actualSize < endSize)
		{
			int ret = Receive(data + actualSize, endSize - actualSize, flags);
			if (ret <= 0)
			{
				// FIXME: Why not -1 ?
				return actualSize;
			}
			actualSize += ret;
		}
		return actualSize;
	}
}
