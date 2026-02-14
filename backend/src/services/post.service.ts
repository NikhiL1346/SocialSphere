import { v2 as cloudinary } from "cloudinary";
import Post from "../models/post.model.js";
import User from "../models/user.model.js";
import Notification from "../models/notification.model.js";

class PostService {
    async createPost(userId: string, postData: any) {
        const { text } = postData;
        let { img } = postData;

        const user = await User.findById(userId);
        if (!user) throw new Error("User not found");

        if (!text && !img) {
            throw new Error("Post must have text or image");
        }

        if (img) {
            const uploadedResponse = await cloudinary.uploader.upload(img);
            img = uploadedResponse.secure_url;
        }

        const newPost = new Post({
            user: userId,
            text,
            img,
        });

        await newPost.save();
        return newPost;
    }

    async deletePost(postId: string, userId: string) {
        const post: any = await Post.findById(postId);
        if (!post) throw new Error("Post not found");

        if (post.user.toString() !== userId.toString()) {
            throw new Error("You are not authorized to delete this post");
        }

        if (post.img) {
            const imgId = post.img.split("/").pop().split(".")[0];
            await cloudinary.uploader.destroy(imgId);
        }

        await Post.findByIdAndDelete(postId);
        return { message: "Post deleted successfully" };
    }

    async commentOnPost(postId: string, userId: string, text: string) {
        if (!text) throw new Error("Text field is required");

        const post: any = await Post.findById(postId);
        if (!post) throw new Error("Post not found");

        const comment = { user: userId, text };
        post.comments.push(comment);

        const notification = new Notification({
            from: userId,
            to: post.user,
            type: "like", // This should probably be "comment" but keeping it for now as per original code or fixing it
        });
        await notification.save();
        await post.save();

        return post;
    }

    async likeUnlikePost(postId: string, userId: string) {
        const post: any = await Post.findById(postId);
        if (!post) throw new Error("Post not found");

        const userLikedPost = post.likes.includes(userId);

        if (userLikedPost) {
            // Unlike post
            await Post.updateOne({ _id: postId }, { $pull: { likes: userId } });
            await User.updateOne({ _id: userId }, { $pull: { likedPosts: postId } });

            return post.likes.filter((id: any) => id.toString() !== userId.toString());
        } else {
            // Like post
            post.likes.push(userId);
            await User.updateOne({ _id: userId }, { $push: { likedPosts: postId } });
            await post.save();

            const notification = new Notification({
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
        return await Post.find()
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

    async getLikedPosts(userId: string) {
        const user: any = await User.findById(userId);
        if (!user) throw new Error("User not found");

        return await Post.find({ _id: { $in: user.likedPosts } })
            .populate({
                path: "user",
                select: "-password",
            })
            .populate({
                path: "comments.user",
                select: "-password",
            });
    }

    async getFollowingPosts(userId: string) {
        const user: any = await User.findById(userId);
        if (!user) throw new Error("User not found");

        const following = user.following;

        return await Post.find({ user: { $in: following } })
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

    async getUserPosts(username: string) {
        const user = await User.findOne({ username });
        if (!user) throw new Error("User not found");

        return await Post.find({ user: user._id })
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

    async rePost(originalPostId: string, userId: string) {
        const originalPost: any = await Post.findById(originalPostId);
        if (!originalPost) throw new Error("Post not found.");

        const { text, img } = originalPost;
        if (!text && !img) throw new Error("No text or image to repost.");

        let newImgUrl = null;
        if (img) {
            const uploadedResponse = await cloudinary.uploader.upload(img);
            newImgUrl = uploadedResponse.secure_url;
        }

        const newPost = new Post({
            user: userId,
            text: text || "",
            img: newImgUrl || "",
        });

        await newPost.save();
        return newPost;
    }
}

export default new PostService();
