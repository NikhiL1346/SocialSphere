"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const cloudinary_1 = require("cloudinary");
const post_model_js_1 = __importDefault(require("../models/post.model.js"));
const user_model_js_1 = __importDefault(require("../models/user.model.js"));
const notification_model_js_1 = __importDefault(require("../models/notification.model.js"));
class PostService {
    async createPost(userId, postData) {
        const { text } = postData;
        let { img } = postData;
        const user = await user_model_js_1.default.findById(userId);
        if (!user)
            throw new Error("User not found");
        if (!text && !img) {
            throw new Error("Post must have text or image");
        }
        if (img) {
            const uploadedResponse = await cloudinary_1.v2.uploader.upload(img);
            img = uploadedResponse.secure_url;
        }
        const newPost = new post_model_js_1.default({
            user: userId,
            text,
            img,
        });
        await newPost.save();
        return newPost;
    }
    async deletePost(postId, userId) {
        const post = await post_model_js_1.default.findById(postId);
        if (!post)
            throw new Error("Post not found");
        if (post.user.toString() !== userId.toString()) {
            throw new Error("You are not authorized to delete this post");
        }
        if (post.img) {
            const imgId = post.img.split("/").pop().split(".")[0];
            await cloudinary_1.v2.uploader.destroy(imgId);
        }
        await post_model_js_1.default.findByIdAndDelete(postId);
        return { message: "Post deleted successfully" };
    }
    async commentOnPost(postId, userId, text) {
        if (!text)
            throw new Error("Text field is required");
        const post = await post_model_js_1.default.findById(postId);
        if (!post)
            throw new Error("Post not found");
        const comment = { user: userId, text };
        post.comments.push(comment);
        const notification = new notification_model_js_1.default({
            from: userId,
            to: post.user,
            type: "like", // This should probably be "comment" but keeping it for now as per original code or fixing it
        });
        await notification.save();
        await post.save();
        return post;
    }
    async likeUnlikePost(postId, userId) {
        const post = await post_model_js_1.default.findById(postId);
        if (!post)
            throw new Error("Post not found");
        const userLikedPost = post.likes.includes(userId);
        if (userLikedPost) {
            // Unlike post
            await post_model_js_1.default.updateOne({ _id: postId }, { $pull: { likes: userId } });
            await user_model_js_1.default.updateOne({ _id: userId }, { $pull: { likedPosts: postId } });
            return post.likes.filter((id) => id.toString() !== userId.toString());
        }
        else {
            // Like post
            post.likes.push(userId);
            await user_model_js_1.default.updateOne({ _id: userId }, { $push: { likedPosts: postId } });
            await post.save();
            const notification = new notification_model_js_1.default({
                from: userId,
                to: post.user,
                type: "like",
                // post: postId, // Notification model doesn't have post field in our interface yet, but it's in original schema
            });
            await notification.save();
            return post.likes;
        }
    }
    async getAllPosts() {
        return await post_model_js_1.default.find()
            .sort({ createdAt: -1 })
            .populate({
            path: "user",
            select: "-password",
        })
            .populate({
            path: "comments.user",
            select: "-password",
        });
    }
    async getLikedPosts(userId) {
        const user = await user_model_js_1.default.findById(userId);
        if (!user)
            throw new Error("User not found");
        return await post_model_js_1.default.find({ _id: { $in: user.likedPosts } })
            .populate({
            path: "user",
            select: "-password",
        })
            .populate({
            path: "comments.user",
            select: "-password",
        });
    }
    async getFollowingPosts(userId) {
        const user = await user_model_js_1.default.findById(userId);
        if (!user)
            throw new Error("User not found");
        const following = user.following;
        return await post_model_js_1.default.find({ user: { $in: following } })
            .sort({ createdAt: -1 })
            .populate({
            path: "user",
            select: "-password",
        })
            .populate({
            path: "comments.user",
            select: "-password",
        });
    }
    async getUserPosts(username) {
        const user = await user_model_js_1.default.findOne({ username });
        if (!user)
            throw new Error("User not found");
        return await post_model_js_1.default.find({ user: user._id })
            .sort({ createdAt: -1 })
            .populate({
            path: "user",
            select: "-password",
        })
            .populate({
            path: "comments.user",
            select: "-password",
        });
    }
    async rePost(originalPostId, userId) {
        const originalPost = await post_model_js_1.default.findById(originalPostId);
        if (!originalPost)
            throw new Error("Post not found.");
        const { text, img } = originalPost;
        if (!text && !img)
            throw new Error("No text or image to repost.");
        let newImgUrl = null;
        if (img) {
            const uploadedResponse = await cloudinary_1.v2.uploader.upload(img);
            newImgUrl = uploadedResponse.secure_url;
        }
        const newPost = new post_model_js_1.default({
            user: userId,
            text: text || "",
            img: newImgUrl || "",
        });
        await newPost.save();
        return newPost;
    }
}
exports.default = new PostService();
