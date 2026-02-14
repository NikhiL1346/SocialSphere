"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateUser = exports.getSuggestedUsers = exports.followUnfollowUser = exports.getUserProfile = void 0;
const user_service_js_1 = __importDefault(require("../services/user.service.js"));
const logger_js_1 = __importDefault(require("../utils/logger.js"));
const getUserProfile = async (req, res) => {
    try {
        const user = await user_service_js_1.default.getUserProfile(req.params.username);
        res.status(200).json(user);
    }
    catch (error) {
        logger_js_1.default.error(`Error in getUserProfile: ${error.message}`);
        res.status(404).json({ error: error.message });
    }
};
exports.getUserProfile = getUserProfile;
const followUnfollowUser = async (req, res) => {
    try {
        const result = await user_service_js_1.default.followUnfollowUser(req.params.id, req.user?._id);
        logger_js_1.default.info(`User ${req.user?.username} performed follow/unfollow on ${req.params.id}`);
        res.status(200).json(result);
    }
    catch (error) {
        logger_js_1.default.error(`Error in followUnfollowUser: ${error.message}`);
        res.status(400).json({ error: error.message });
    }
};
exports.followUnfollowUser = followUnfollowUser;
const getSuggestedUsers = async (req, res) => {
    try {
        const users = await user_service_js_1.default.getSuggestedUsers(req.user?._id);
        res.status(200).json(users);
    }
    catch (error) {
        logger_js_1.default.error(`Error in getSuggestedUsers: ${error.message}`);
        res.status(500).json({ error: error.message });
    }
};
exports.getSuggestedUsers = getSuggestedUsers;
const updateUser = async (req, res) => {
    try {
        const user = await user_service_js_1.default.updateUser(req.user?._id, req.body);
        logger_js_1.default.info(`User ${user.username} updated their profile`);
        res.status(200).json(user);
    }
    catch (error) {
        logger_js_1.default.error(`Error in updateUser: ${error.message}`);
        res.status(400).json({ error: error.message });
    }
};
exports.updateUser = updateUser;
