import { v2 as cloudinary } from "cloudinary";
import Post from "../models/post.model.js";
import User from "../models/user.model.js";
import Notification from "../models/notification.model.js";
import { getReceiverSocketId, io } from "../lib/socket.js";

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

		// Only notify if commenter is not the post owner
		if (post.user.toString() !== userId.toString()) {
			const notification = new Notification({
				from: userId,
				to: post.user,
				type: "comment",
			});
			await notification.save();

			const receiverSocketId = getReceiverSocketId(post.user.toString());
			if (receiverSocketId) {
				io.to(receiverSocketId).emit("newNotification", notification);
			}
		}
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

            const receiverSocketId = getReceiverSocketId(post.user.toString());
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("newNotification", notification);
            }

            return post.likes;
        }
    }

    async getAllPosts(page: number = 1, limit: number = 20) {
        const skip = (page - 1) * limit;
        const [posts, total] = await Promise.all([
            Post.find()
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate({ path: "user", select: "-password" })
                .populate({ path: "comments.user", select: "-password" }),
            Post.countDocuments(),
        ]);
        return { posts, total, page, limit, hasMore: skip + posts.length < total };
    }

    async getLikedPosts(userId: string, page: number = 1, limit: number = 20) {
        const user: any = await User.findById(userId);
        if (!user) throw new Error("User not found");

        const skip = (page - 1) * limit;
        const filter = { _id: { $in: user.likedPosts } };
        const [posts, total] = await Promise.all([
            Post.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate({ path: "user", select: "-password" })
                .populate({ path: "comments.user", select: "-password" }),
            Post.countDocuments(filter),
        ]);
        return { posts, total, page, limit, hasMore: skip + posts.length < total };
    }

    async getFollowingPosts(userId: string, page: number = 1, limit: number = 20) {
        const user: any = await User.findById(userId);
        if (!user) throw new Error("User not found");

        const following = user.following;
        const skip = (page - 1) * limit;
        const filter = { user: { $in: following } };
        const [posts, total] = await Promise.all([
            Post.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate({ path: "user", select: "-password" })
                .populate({ path: "comments.user", select: "-password" }),
            Post.countDocuments(filter),
        ]);
        return { posts, total, page, limit, hasMore: skip + posts.length < total };
    }

    async getUserPosts(username: string, page: number = 1, limit: number = 20) {
        const user = await User.findOne({ username });
        if (!user) throw new Error("User not found");

        const skip = (page - 1) * limit;
        const filter = { user: user._id };
        const [posts, total] = await Promise.all([
            Post.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate({ path: "user", select: "-password" })
                .populate({ path: "comments.user", select: "-password" }),
            Post.countDocuments(filter),
        ]);
        return { posts, total, page, limit, hasMore: skip + posts.length < total };
    }

    async rePost(originalPostId: string, userId: string) {
        const originalPost: any = await Post.findById(originalPostId);
        if (!originalPost) throw new Error("Post not found.");

        const { text, img } = originalPost;
        if (!text && !img) throw new Error("No text or image to repost.");

        // Reuse the existing Cloudinary URL — no need to re-upload
        const newPost = new Post({
            user: userId,
            text: text || "",
            img: img || "",
        });

        await newPost.save();
        return newPost;
    }
}

export default new PostService();
