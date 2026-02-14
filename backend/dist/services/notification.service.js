"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const notification_model_js_1 = __importDefault(require("../models/notification.model.js"));
class NotificationService {
    async getNotifications(userId) {
        const notifications = await notification_model_js_1.default.find({ to: userId }).populate({
            path: "from",
            select: "username profileImg",
        });
        await notification_model_js_1.default.updateMany({ to: userId }, { read: true });
        return notifications;
    }
    async deleteNotifications(userId) {
        await notification_model_js_1.default.deleteMany({ to: userId });
        return { message: "Notifications deleted successfully" };
    }
}
exports.default = new NotificationService();
