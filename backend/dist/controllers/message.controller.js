import messageService from "../services/message.service.js";
import logger from "../utils/logger.js";
export const sendMessage = async (req, res) => {
    try {
        const newMessage = await messageService.sendMessage(req.user?._id, req.params.id, req.body);
        logger.info(`User ${req.user?.username} sent a message to ${req.params.id}`);
        res.status(201).json(newMessage);
    }
    catch (error) {
        logger.error(`Error in sendMessage controller: ${error.message}`);
        res.status(500).json({ error: "Internal server error" });
    }
};
export const getMessages = async (req, res) => {
    try {
        const messages = await messageService.getMessages(req.user?._id, req.params.id);
        res.status(200).json(messages);
    }
    catch (error) {
        logger.error(`Error in getMessages controller: ${error.message}`);
        res.status(500).json({ error: "Internal server error" });
    }
};
export const getUsersForSidebar = async (req, res) => {
    try {
        const filteredUsers = await messageService.getUsersForSidebar(req.user?._id);
        res.status(200).json(filteredUsers);
    }
    catch (error) {
        logger.error(`Error in getUsersForSidebar: ${error.message}`);
        res.status(500).json({ error: "Internal server error" });
    }
};
