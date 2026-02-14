import Conversation from "../models/conversation.model.js";
import Message from "../models/message.model.js";
import User from "../models/user.model.js";
import { getReceiverSocketId, io } from "../lib/socket.js";
import { v2 as cloudinary } from "cloudinary";
class MessageService {
    async sendMessage(senderId, receiverId, messageData) {
        const { text, image } = messageData;
        let imageUrl = "";
        if (image) {
            const uploadResponse = await cloudinary.uploader.upload(image);
            imageUrl = uploadResponse.secure_url;
        }
        let conversation = await Conversation.findOne({
            participants: { $all: [senderId, receiverId] },
        });
        if (!conversation) {
            conversation = await Conversation.create({
                participants: [senderId, receiverId],
            });
        }
        const newMessage = new Message({
            senderId,
            receiverId, // Corrected from getReceiverId in original code
            text,
            image: imageUrl,
        });
        if (newMessage) {
            conversation.messages.push(newMessage._id);
        }
        await Promise.all([conversation.save(), newMessage.save()]);
        const receiverSocketId = getReceiverSocketId(receiverId);
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("newMessage", newMessage);
        }
        return newMessage;
    }
    async getMessages(senderId, userToChatId) {
        const conversation = await Conversation.findOne({
            participants: { $all: [senderId, userToChatId] },
        }).populate("messages");
        if (!conversation)
            return [];
        return conversation.messages;
    }
    async getUsersForSidebar(loggedInUserId) {
        return await User.find({ _id: { $ne: loggedInUserId } }).select("-password");
    }
}
export default new MessageService();
