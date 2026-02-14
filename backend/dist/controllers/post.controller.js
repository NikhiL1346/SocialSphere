"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.rePost = exports.getUserPosts = exports.getFollowingPosts = exports.getLikedPosts = exports.getAllPosts = exports.likeUnlikePost = exports.commentOnPost = exports.deletePost = exports.createPost = void 0;
const post_service_js_1 = __importDefault(require("../services/post.service.js"));
const logger_js_1 = __importDefault(require("../utils/logger.js"));
const createPost = async (req, res) => {
    try {
        const newPost = await post_service_js_1.default.createPost(req.user?._id, req.body);
        logger_js_1.default.info(`User ${req.user?.username} created a post`);
        res.status(201).json(newPost);
    }
    catch (error) {
        logger_js_1.default.error(`Error in createPost controller: ${error.message}`);
        res.status(500).json({ error: error.message || "Internal server error" });
    }
};
exports.createPost = createPost;
const deletePost = async (req, res) => {
    try {
        const result = await post_service_js_1.default.deletePost(req.params.id, req.user?._id);
        logger_js_1.default.info(`User ${req.user?.username} deleted post ${req.params.id}`);
        res.status(200).json(result);
    }
    catch (error) {
        logger_js_1.default.error(`Error in deletePost controller: ${error.message}`);
        res.status(500).json({ error: error.message || "Internal server error" });
    }
};
exports.deletePost = deletePost;
const commentOnPost = async (req, res) => {
    try {
        const updatedPost = await post_service_js_1.default.commentOnPost(req.params.id, req.user?._id, req.body.text);
        logger_js_1.default.info(`User ${req.user?.username} commented on post ${req.params.id}`);
        res.status(200).json(updatedPost);
    }
    catch (error) {
        logger_js_1.default.error(`Error in commentOnPost controller: ${error.message}`);
        res.status(500).json({ error: error.message || "Internal server error" });
    }
};
exports.commentOnPost = commentOnPost;
const likeUnlikePost = async (req, res) => {
    try {
        const updatedLikes = await post_service_js_1.default.likeUnlikePost(req.params.id, req.user?._id);
        logger_js_1.default.info(`User ${req.user?.username} liked/unliked post ${req.params.id}`);
        res.status(200).json(updatedLikes);
    }
    catch (error) {
        logger_js_1.default.error(`Error in likeUnlikePost controller: ${error.message}`);
        res.status(500).json({ error: error.message || "Internal server error" });
    }
};
exports.likeUnlikePost = likeUnlikePost;
const getAllPosts = async (req, res) => {
    try {
        const posts = await post_service_js_1.default.getAllPosts();
        res.status(200).json(posts);
    }
    catch (error) {
        logger_js_1.default.error(`Error in getAllPosts controller: ${error.message}`);
        res.status(500).json({ error: "Internal server error" });
    }
};
exports.getAllPosts = getAllPosts;
const getLikedPosts = async (req, res) => {
    try {
        const likedPosts = await post_service_js_1.default.getLikedPosts(req.params.id);
        res.status(200).json(likedPosts);
    }
    catch (error) {
        logger_js_1.default.error(`Error in getLikedPosts controller: ${error.message}`);
        res.status(500).json({ error: "Internal server error" });
    }
};
exports.getLikedPosts = getLikedPosts;
const getFollowingPosts = async (req, res) => {
    try {
        const feedPosts = await post_service_js_1.default.getFollowingPosts(req.user?._id);
        res.status(200).json(feedPosts);
    }
    catch (error) {
        logger_js_1.default.error(`Error in getFollowingPosts controller: ${error.message}`);
        res.status(500).json({ error: "Internal server error" });
    }
};
exports.getFollowingPosts = getFollowingPosts;
const getUserPosts = async (req, res) => {
    try {
        const posts = await post_service_js_1.default.getUserPosts(req.params.username);
        res.status(200).json(posts);
    }
    catch (error) {
        logger_js_1.default.error(`Error in getUserPosts controller: ${error.message}`);
        res.status(500).json({ error: "Internal server error" });
    }
};
exports.getUserPosts = getUserPosts;
const rePost = async (req, res) => {
    try {
        const result = await post_service_js_1.default.rePost(req.params.id, req.user?._id);
        logger_js_1.default.info(`User ${req.user?.username} reposted post ${req.params.id}`);
        res.status(200).json(result);
    }
    catch (error) {
        logger_js_1.default.error(`Error in repost controller: ${error.message}`);
        res.status(500).json({ error: error.message || "Internal Server Error" });
    }
};
exports.rePost = rePost;
