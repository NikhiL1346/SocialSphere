"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const conversation_model_js_1 = __importDefault(require("../models/conversation.model.js"));
const message_model_js_1 = __importDefault(require("../models/message.model.js"));
const user_model_js_1 = __importDefault(require("../models/user.model.js"));
const socket_js_1 = require("../lib/socket.js");
const cloudinary_1 = require("cloudinary");
class MessageService {
    async sendMessage(senderId, receiverId, messageData) {
        const { text, image } = messageData;
        let imageUrl = "";
        if (image) {
            const uploadResponse = await cloudinary_1.v2.uploader.upload(image);
            imageUrl = uploadResponse.secure_url;
        }
        let conversation = await conversation_model_js_1.default.findOne({
            participants: { $all: [senderId, receiverId] },
        });
        if (!conversation) {
            conversation = await conversation_model_js_1.default.create({
                participants: [senderId, receiverId],
            });
        }
        const newMessage = new message_model_js_1.default({
            senderId,
            receiverId, // Corrected from getReceiverId in original code
            text,
            image: imageUrl,
        });
        if (newMessage) {
            conversation.messages.push(newMessage._id);
        }
        await Promise.all([conversation.save(), newMessage.save()]);
        const receiverSocketId = (0, socket_js_1.getReceiverSocketId)(receiverId);
        if (receiverSocketId) {
            socket_js_1.io.to(receiverSocketId).emit("newMessage", newMessage);
        }
        return newMessage;
    }
    async getMessages(senderId, userToChatId) {
        const conversation = await conversation_model_js_1.default.findOne({
            participants: { $all: [senderId, userToChatId] },
        }).populate("messages");
        if (!conversation)
            return [];
        return conversation.messages;
    }
    async getUsersForSidebar(loggedInUserId) {
        return await user_model_js_1.default.find({ _id: { $ne: loggedInUserId } }).select("-password");
    }
}
exports.default = new MessageService();
