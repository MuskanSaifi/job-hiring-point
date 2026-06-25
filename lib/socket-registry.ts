import type { Server } from "socket.io";

let ioSingleton: Server | null = null;

export function registerSocketServer(io: Server) {
  ioSingleton = io;
}

export function getSocketServer(): Server | null {
  return ioSingleton;
}
