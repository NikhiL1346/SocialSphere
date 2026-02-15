import { Server, Socket } from "socket.io";
import http from "http";
import express from "express";
import logger from "../utils/logger.js";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: ["http://localhost:3000", "http://localhost:3001", "http://localhost:3002", "http://localhost:3003", "http://localhost:3004", "http://localhost:3005", "http://localhost:3006"],
        methods: ["GET", "POST"],
        credentials: true,
    },
});

export const getReceiverSocketId = (receiverId: string): string | undefined => {
    return userSocketMap[receiverId];
};

interface UserSocketMap {
    [key: string]: string;
}

const userSocketMap: UserSocketMap = {}; // {userId: socketId}

io.on("connection", (socket: Socket) => {
    logger.info(`A user connected: ${socket.id}`);

    const userId = socket.handshake.query.userId as string;
    if (userId !== "undefined") userSocketMap[userId] = socket.id;

    // io.emit() is used to send events to all the connected clients
    io.emit("getOnlineUsers", Object.keys(userSocketMap));

    socket.on("typing", (receiverId: string) => {
        const receiverSocketId = userSocketMap[receiverId];
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("typing", userId);
        }
    });

    socket.on("stopTyping", (receiverId: string) => {
        const receiverSocketId = userSocketMap[receiverId];
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("stopTyping", userId);
        }
    });

    socket.on("disconnect", () => {
        logger.info(`User disconnected: ${socket.id}`);
        delete userSocketMap[userId];
        io.emit("getOnlineUsers", Object.keys(userSocketMap));
    });
});

export { app, io, server };
