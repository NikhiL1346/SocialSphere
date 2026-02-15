import { Request, Response } from "express";
import messageService from "../services/message.service.js";
import logger from "../utils/logger.js";

import { getReceiverSocketId, io } from "../lib/socket.js";

export const sendMessage = async (req: Request, res: Response) => {
    try {
        const newMessage = await messageService.sendMessage(req.user?._id as string, req.params.id as string, req.body);
        
        const receiverSocketId = getReceiverSocketId(req.params.id);
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("newMessage", newMessage);
        }

        logger.info(`User ${req.user?.username} sent a message to ${req.params.id}`);
        res.status(201).json(newMessage);
    } catch (error: any) {
        logger.error(`Error in sendMessage controller: ${error.message}`);
        res.status(500).json({ error: "Internal server error" });
    }
};

export const getMessages = async (req: Request, res: Response) => {
    try {
        const messages = await messageService.getMessages(req.user?._id as string, req.params.id as string);
        res.status(200).json(messages);
    } catch (error: any) {
        logger.error(`Error in getMessages controller: ${error.message}`);
        res.status(500).json({ error: "Internal server error" });
    }
};

export const getUsersForSidebar = async (req: Request, res: Response) => {
    try {
        const filteredUsers = await messageService.getUsersForSidebar(req.user?._id as string);
        res.status(200).json(filteredUsers);
    } catch (error: any) {
        logger.error(`Error in getUsersForSidebar: ${error.message}`);
        res.status(500).json({ error: "Internal server error" });
    }
};
