import { io, type Socket } from "socket.io-client";

/** Optional: set NEXT_PUBLIC_SOCKET_URL to your Socket.io server (custom Node process). */
export function connectOptionalSocket(): Socket | null {
  const url = process.env.NEXT_PUBLIC_SOCKET_URL;
  if (!url) return null;
  return io(url, { path: "/socket.io", transports: ["websocket"] });
}
