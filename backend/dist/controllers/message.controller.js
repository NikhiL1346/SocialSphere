"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUsersForSidebar = exports.getMessages = exports.sendMessage = void 0;
const message_service_js_1 = __importDefault(require("../services/message.service.js"));
const logger_js_1 = __importDefault(require("../utils/logger.js"));
const sendMessage = async (req, res) => {
    try {
        const newMessage = await message_service_js_1.default.sendMessage(req.user?._id, req.params.id, req.body);
        logger_js_1.default.info(`User ${req.user?.username} sent a message to ${req.params.id}`);
        res.status(201).json(newMessage);
    }
    catch (error) {
        logger_js_1.default.error(`Error in sendMessage controller: ${error.message}`);
        res.status(500).json({ error: "Internal server error" });
    }
};
exports.sendMessage = sendMessage;
const getMessages = async (req, res) => {
    try {
        const messages = await message_service_js_1.default.getMessages(req.user?._id, req.params.id);
        res.status(200).json(messages);
    }
    catch (error) {
        logger_js_1.default.error(`Error in getMessages controller: ${error.message}`);
        res.status(500).json({ error: "Internal server error" });
    }
};
exports.getMessages = getMessages;
const getUsersForSidebar = async (req, res) => {
    try {
        const filteredUsers = await message_service_js_1.default.getUsersForSidebar(req.user?._id);
        res.status(200).json(filteredUsers);
    }
    catch (error) {
        logger_js_1.default.error(`Error in getUsersForSidebar: ${error.message}`);
        res.status(500).json({ error: "Internal server error" });
    }
};
exports.getUsersForSidebar = getUsersForSidebar;
