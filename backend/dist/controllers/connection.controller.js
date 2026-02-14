import connectionService from "../services/connection.service.js";
import logger from "../utils/logger.js";
export const getFollowers = async (req, res) => {
    try {
        const followers = await connectionService.getFollowers(req.params.username);
        res.status(200).json(followers);
    }
    catch (error) {
        logger.error(`Error in getFollowers: ${error.message}`);
        res.status(500).json({ error: error.message });
    }
};
export const getFollowing = async (req, res) => {
    try {
        const following = await connectionService.getFollowing(req.params.username);
        res.status(200).json(following);
    }
    catch (error) {
        logger.error(`Error in getFollowing: ${error.message}`);
        res.status(500).json({ error: error.message });
    }
};
