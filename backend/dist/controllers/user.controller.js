import userService from "../services/user.service.js";
import logger from "../utils/logger.js";
export const getUserProfile = async (req, res) => {
    try {
        const user = await userService.getUserProfile(req.params.username);
        res.status(200).json(user);
    }
    catch (error) {
        logger.error(`Error in getUserProfile: ${error.message}`);
        res.status(404).json({ error: error.message });
    }
};
export const followUnfollowUser = async (req, res) => {
    try {
        const result = await userService.followUnfollowUser(req.params.id, req.user?._id);
        logger.info(`User ${req.user?.username} performed follow/unfollow on ${req.params.id}`);
        res.status(200).json(result);
    }
    catch (error) {
        logger.error(`Error in followUnfollowUser: ${error.message}`);
        res.status(400).json({ error: error.message });
    }
};
export const getSuggestedUsers = async (req, res) => {
    try {
        const users = await userService.getSuggestedUsers(req.user?._id);
        res.status(200).json(users);
    }
    catch (error) {
        logger.error(`Error in getSuggestedUsers: ${error.message}`);
        res.status(500).json({ error: error.message });
    }
};
export const updateUser = async (req, res) => {
    try {
        const user = await userService.updateUser(req.user?._id, req.body);
        logger.info(`User ${user.username} updated their profile`);
        res.status(200).json(user);
    }
    catch (error) {
        logger.error(`Error in updateUser: ${error.message}`);
        res.status(400).json({ error: error.message });
    }
};
