import Conversation from "../models/conversation.model.js";
import Message from "../models/message.model.js";
import User from "../models/user.model.js";
import { getReceiverSocketId, io } from "../lib/socket.js";
import { v2 as cloudinary } from "cloudinary";

class MessageService {
    async sendMessage(senderId: string, receiverId: string, messageData: any) {
        const { text, image } = messageData;

        let imageUrl = "";
        if (image) {
            const uploadResponse = await cloudinary.uploader.upload(image);
            imageUrl = uploadResponse.secure_url;
        }

        let conversation: any = await Conversation.findOne({
            participants: { $all: [senderId, receiverId] },
        });

        if (!conversation) {
            conversation = await Conversation.create({
                participants: [senderId, receiverId],
            });
        }

        const newMessage: any = new Message({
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

    async getMessages(senderId: string, userToChatId: string) {
        const conversation: any = await Conversation.findOne({
            participants: { $all: [senderId, userToChatId] },
        }).populate("messages");

        if (!conversation) return [];
        return conversation.messages;
    }

    async getUsersForSidebar(loggedInUserId: string) {
        // Find conversations the user is part of
        const conversations: any[] = await Conversation.find({
            participants: loggedInUserId,
        }).populate("participants", "-password");

        // Extract the participant to show in the sidebar
        const usersWithConversations = conversations.map((conv) => {
            const participants = conv.participants;
            // If it's a self-conversation (both are me), return me
            if (participants.length === 2 && participants[0]._id.toString() === participants[1]._id.toString()) {
                return participants[0];
            }
            // Otherwise, find the other person
            return participants.find((p: any) => p._id.toString() !== loggedInUserId.toString());
        }).filter(Boolean);

        // If no conversations yet, return all users including self
        if (usersWithConversations.length === 0) {
            const allUsers = await User.find({})
                .select("-password")
                .limit(30)
                .sort({ createdAt: -1 });
            return allUsers;
        }

        // Ensure current user is included if they have a self-conversation
        return usersWithConversations;
    }
}

export default new MessageService();
