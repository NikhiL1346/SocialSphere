import bcrypt from "bcryptjs";
import { v2 as cloudinary } from "cloudinary";
import User from "../models/user.model.js";
import Notification from "../models/notification.model.js";
import { getReceiverSocketId, io } from "../lib/socket.js";
import mongoose from "mongoose";

class UserService {
    async getUserProfile(username: string) {
        const user = await User.findOne({ username }).select("-password");
        if (!user) throw new Error("User not found");
        return user;
    }

    async followUnfollowUser(userIdToModify: string, currentUserId: string) {
        const userToModify = await User.findById(userIdToModify);
        const currentUser: any = await User.findById(currentUserId);

        if (userIdToModify === currentUserId.toString()) {
            throw new Error("You can't follow/unfollow yourself");
        }

        if (!userToModify || !currentUser) throw new Error("User not found");

        const isFollowing = currentUser.following.includes(userIdToModify);

        if (isFollowing) {
            // Unfollow
            await User.findByIdAndUpdate(userIdToModify, { $pull: { followers: currentUserId } });
            await User.findByIdAndUpdate(currentUserId, { $pull: { following: userIdToModify } });
            return { message: "User unfollowed successfully" };
        } else {
            // Follow
            await User.findByIdAndUpdate(userIdToModify, { $push: { followers: currentUserId } });
            await User.findByIdAndUpdate(currentUserId, { $push: { following: userIdToModify } });

            const newNotification = new Notification({
                type: "follow",
                from: currentUserId,
                to: userIdToModify,
            });
            await newNotification.save();

            const receiverSocketId = getReceiverSocketId(userIdToModify);
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("newNotification", newNotification);
            }

            return { message: "User followed successfully" };
        }
    }

    async getSuggestedUsers(userId: string) {
        const user: any = await User.findById(userId).select("following followers");
        const myFollowing = user?.following.map((id: any) => id.toString()) || [];
        const myFollowers = user?.followers.map((id: any) => id.toString()) || [];

        const relevantUsers = [...new Set([...myFollowing, ...myFollowers])];

        const connections = relevantUsers.length
            ? await User.find({ _id: { $in: relevantUsers } }).select("following followers")
            : [];

        let suggestedUserIds = new Set<string>();
        connections.forEach((connection: any) => {
            connection.followers.forEach((followerId: any) => suggestedUserIds.add(followerId.toString()));
            connection.following.forEach((followingId: any) => suggestedUserIds.add(followingId.toString()));
        });

        const filteredSuggestedUserIds = Array.from(suggestedUserIds).filter(
            (id) => !myFollowing.includes(id) && id !== userId.toString()
        );

        let suggestedUsers = await User.find({ _id: { $in: filteredSuggestedUserIds } })
            .select("-password")
            .limit(10);

        if (suggestedUsers.length < 10) {
            const suggestedUserIdsSet = new Set(suggestedUsers.map((u) => u._id.toString()));
            const limit = 10 - suggestedUsers.length;
            const userRandom = await User.aggregate([
                {
                    $match: {
                        _id: {
                            $nin: [
                                ...myFollowing.map((id: string) => new mongoose.Types.ObjectId(id)),
                                new mongoose.Types.ObjectId(userId),
                                ...Array.from(suggestedUserIdsSet).map((id) => new mongoose.Types.ObjectId(id)),
                            ],
                        },
                    },
                },
                { $sample: { size: limit } },
                {
                    $project: {
                        _id: 1,
                        username: 1,
                        fullName: 1,
                        profileImg: 1,
                        bio: 1,
                    },
                },
            ]);
            return [...suggestedUsers, ...userRandom];
        }

        return suggestedUsers;
    }

    async updateUser(userId: string, updateData: any) {
        const { fullName, email, username, currentPassword, newPassword, bio, link } = updateData;
        let { profileImg, coverImg } = updateData;

        let user: any = await User.findById(userId);
        if (!user) throw new Error("User not found");

        if ((!newPassword && currentPassword) || (!currentPassword && newPassword)) {
            throw new Error("Please provide both current password and new password");
        }

        if (currentPassword && newPassword) {
            const isMatch = await bcrypt.compare(currentPassword, user.password);
            if (!isMatch) throw new Error("Current password is incorrect");
            if (newPassword.length < 6) {
                throw new Error("Password must be at least 6 characters long");
            }

            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(newPassword, salt);
        }

        if (profileImg) {
            if (user.profileImg) {
                await cloudinary.uploader.destroy(user.profileImg.split("/").pop().split(".")[0]);
            }
            const uploadedResponse = await cloudinary.uploader.upload(profileImg);
            profileImg = uploadedResponse.secure_url;
        }

        if (coverImg) {
            if (user.coverImg) {
                await cloudinary.uploader.destroy(user.coverImg.split("/").pop().split(".")[0]);
            }
            const uploadedResponse = await cloudinary.uploader.upload(coverImg);
            coverImg = uploadedResponse.secure_url;
        }

        user.fullName = fullName || user.fullName;
        user.email = email || user.email;
        user.username = username || user.username;
        user.bio = bio || user.bio;
        user.link = link || user.link;
        user.profileImg = profileImg || user.profileImg;
        user.coverImg = coverImg || user.coverImg;

        user = await user.save();
        user.password = null;

        return user;
    }
}

export default new UserService();
