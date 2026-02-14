"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const cloudinary_1 = require("cloudinary");
const user_model_js_1 = __importDefault(require("../models/user.model.js"));
const notification_model_js_1 = __importDefault(require("../models/notification.model.js"));
const mongoose_1 = __importDefault(require("mongoose"));
class UserService {
    async getUserProfile(username) {
        const user = await user_model_js_1.default.findOne({ username }).select("-password");
        if (!user)
            throw new Error("User not found");
        return user;
    }
    async followUnfollowUser(userIdToModify, currentUserId) {
        const userToModify = await user_model_js_1.default.findById(userIdToModify);
        const currentUser = await user_model_js_1.default.findById(currentUserId);
        if (userIdToModify === currentUserId.toString()) {
            throw new Error("You can't follow/unfollow yourself");
        }
        if (!userToModify || !currentUser)
            throw new Error("User not found");
        const isFollowing = currentUser.following.includes(userIdToModify);
        if (isFollowing) {
            // Unfollow
            await user_model_js_1.default.findByIdAndUpdate(userIdToModify, { $pull: { followers: currentUserId } });
            await user_model_js_1.default.findByIdAndUpdate(currentUserId, { $pull: { following: userIdToModify } });
            return { message: "User unfollowed successfully" };
        }
        else {
            // Follow
            await user_model_js_1.default.findByIdAndUpdate(userIdToModify, { $push: { followers: currentUserId } });
            await user_model_js_1.default.findByIdAndUpdate(currentUserId, { $push: { following: userIdToModify } });
            const newNotification = new notification_model_js_1.default({
                type: "follow",
                from: currentUserId,
                to: userIdToModify,
            });
            await newNotification.save();
            return { message: "User followed successfully" };
        }
    }
    async getSuggestedUsers(userId) {
        const user = await user_model_js_1.default.findById(userId).select("following followers");
        const myFollowing = user?.following.map((id) => id.toString()) || [];
        const myFollowers = user?.followers.map((id) => id.toString()) || [];
        const relevantUsers = [...new Set([...myFollowing, ...myFollowers])];
        const connections = relevantUsers.length
            ? await user_model_js_1.default.find({ _id: { $in: relevantUsers } }).select("following followers")
            : [];
        let suggestedUserIds = new Set();
        connections.forEach((connection) => {
            connection.followers.forEach((followerId) => suggestedUserIds.add(followerId.toString()));
            connection.following.forEach((followingId) => suggestedUserIds.add(followingId.toString()));
        });
        const filteredSuggestedUserIds = Array.from(suggestedUserIds).filter((id) => !myFollowing.includes(id) && id !== userId.toString());
        let suggestedUsers = await user_model_js_1.default.find({ _id: { $in: filteredSuggestedUserIds } })
            .select("-password")
            .limit(10);
        if (suggestedUsers.length < 10) {
            const suggestedUserIdsSet = new Set(suggestedUsers.map((u) => u._id.toString()));
            const limit = 10 - suggestedUsers.length;
            const userRandom = await user_model_js_1.default.aggregate([
                {
                    $match: {
                        _id: {
                            $nin: [
                                ...myFollowing.map((id) => new mongoose_1.default.Types.ObjectId(id)),
                                new mongoose_1.default.Types.ObjectId(userId),
                                ...Array.from(suggestedUserIdsSet).map((id) => new mongoose_1.default.Types.ObjectId(id)),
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
    async updateUser(userId, updateData) {
        const { fullName, email, username, currentPassword, newPassword, bio, link } = updateData;
        let { profileImg, coverImg } = updateData;
        let user = await user_model_js_1.default.findById(userId);
        if (!user)
            throw new Error("User not found");
        if ((!newPassword && currentPassword) || (!currentPassword && newPassword)) {
            throw new Error("Please provide both current password and new password");
        }
        if (currentPassword && newPassword) {
            const isMatch = await bcryptjs_1.default.compare(currentPassword, user.password);
            if (!isMatch)
                throw new Error("Current password is incorrect");
            if (newPassword.length < 6) {
                throw new Error("Password must be at least 6 characters long");
            }
            const salt = await bcryptjs_1.default.genSalt(10);
            user.password = await bcryptjs_1.default.hash(newPassword, salt);
        }
        if (profileImg) {
            if (user.profileImg) {
                await cloudinary_1.v2.uploader.destroy(user.profileImg.split("/").pop().split(".")[0]);
            }
            const uploadedResponse = await cloudinary_1.v2.uploader.upload(profileImg);
            profileImg = uploadedResponse.secure_url;
        }
        if (coverImg) {
            if (user.coverImg) {
                await cloudinary_1.v2.uploader.destroy(user.coverImg.split("/").pop().split(".")[0]);
            }
            const uploadedResponse = await cloudinary_1.v2.uploader.upload(coverImg);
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
exports.default = new UserService();
