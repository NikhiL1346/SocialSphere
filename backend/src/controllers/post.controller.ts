import { Request, Response } from "express";
import postService from "../services/post.service.js";
import logger from "../utils/logger.js";

export const createPost = async (req: Request, res: Response) => {
	try {
		const newPost = await postService.createPost(req.user?._id as string, req.body);
		logger.info(`User ${req.user?.username} created a post`);
		res.status(201).json(newPost);
	} catch (error: any) {
		logger.error(`Error in createPost controller: ${error.message}`);
		res.status(500).json({ error: error.message || "Internal server error" });
	}
};

export const deletePost = async (req: Request, res: Response) => {
	try {
		const result = await postService.deletePost(req.params.id as string, req.user?._id as string);
		logger.info(`User ${req.user?.username} deleted post ${req.params.id}`);
		res.status(200).json(result);
	} catch (error: any) {
		logger.error(`Error in deletePost controller: ${error.message}`);
		res.status(500).json({ error: error.message || "Internal server error" });
	}
};

export const commentOnPost = async (req: Request, res: Response) => {
	try {
		const updatedPost = await postService.commentOnPost(req.params.id as string, req.user?._id as string, req.body.text);
		logger.info(`User ${req.user?.username} commented on post ${req.params.id}`);
		res.status(200).json(updatedPost);
	} catch (error: any) {
		logger.error(`Error in commentOnPost controller: ${error.message}`);
		res.status(500).json({ error: error.message || "Internal server error" });
	}
};

export const likeUnlikePost = async (req: Request, res: Response) => {
	try {
		const updatedLikes = await postService.likeUnlikePost(req.params.id as string, req.user?._id as string);
		logger.info(`User ${req.user?.username} liked/unliked post ${req.params.id}`);
		res.status(200).json(updatedLikes);
	} catch (error: any) {
		logger.error(`Error in likeUnlikePost controller: ${error.message}`);
		res.status(500).json({ error: error.message || "Internal server error" });
	}
};

export const getAllPosts = async (req: Request, res: Response) => {
	try {
		const page = parseInt(req.query.page as string) || 1;
		const limit = parseInt(req.query.limit as string) || 20;
		const result = await postService.getAllPosts(page, limit);
		res.status(200).json(result);
	} catch (error: any) {
		logger.error(`Error in getAllPosts controller: ${error.message}`);
		res.status(500).json({ error: "Internal server error" });
	}
};

export const getLikedPosts = async (req: Request, res: Response) => {
	try {
		const page = parseInt(req.query.page as string) || 1;
		const limit = parseInt(req.query.limit as string) || 20;
		const result = await postService.getLikedPosts(req.params.id as string, page, limit);
		res.status(200).json(result);
	} catch (error: any) {
		logger.error(`Error in getLikedPosts controller: ${error.message}`);
		res.status(500).json({ error: "Internal server error" });
	}
};

export const getFollowingPosts = async (req: Request, res: Response) => {
	try {
		const page = parseInt(req.query.page as string) || 1;
		const limit = parseInt(req.query.limit as string) || 20;
		const result = await postService.getFollowingPosts(req.user?._id as string, page, limit);
		res.status(200).json(result);
	} catch (error: any) {
		logger.error(`Error in getFollowingPosts controller: ${error.message}`);
		res.status(500).json({ error: "Internal server error" });
	}
};

export const getUserPosts = async (req: Request, res: Response) => {
	try {
		const page = parseInt(req.query.page as string) || 1;
		const limit = parseInt(req.query.limit as string) || 20;
		const result = await postService.getUserPosts(req.params.username as string, page, limit);
		res.status(200).json(result);
	} catch (error: any) {
		logger.error(`Error in getUserPosts controller: ${error.message}`);
		res.status(500).json({ error: "Internal server error" });
	}
};

export const rePost = async (req: Request, res: Response) => {
	try {
		const result = await postService.rePost(req.params.id as string, req.user?._id as string);
		logger.info(`User ${req.user?.username} reposted post ${req.params.id}`);
		res.status(200).json(result);
	} catch (error: any) {
		logger.error(`Error in repost controller: ${error.message}`);
		res.status(500).json({ error: error.message || "Internal Server Error" });
	}
};
