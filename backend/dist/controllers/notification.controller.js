"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteNotifications = exports.getNotifications = void 0;
const notification_service_js_1 = __importDefault(require("../services/notification.service.js"));
const logger_js_1 = __importDefault(require("../utils/logger.js"));
const getNotifications = async (req, res) => {
    try {
        const notifications = await notification_service_js_1.default.getNotifications(req.user?._id);
        res.status(200).json(notifications);
    }
    catch (error) {
        logger_js_1.default.error(`Error in getNotifications function: ${error.message}`);
        res.status(500).json({ error: "Internal Server Error" });
    }
};
exports.getNotifications = getNotifications;
const deleteNotifications = async (req, res) => {
    try {
        const result = await notification_service_js_1.default.deleteNotifications(req.user?._id);
        logger_js_1.default.info(`User ${req.user?.username} deleted their notifications`);
        res.status(200).json(result);
    }
    catch (error) {
        logger_js_1.default.error(`Error in deleteNotifications function: ${error.message}`);
        res.status(500).json({ error: "Internal Server Error" });
    }
};
exports.deleteNotifications = deleteNotifications;
