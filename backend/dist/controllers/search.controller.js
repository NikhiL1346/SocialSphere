import searchService from "../services/search.service.js";
import logger from "../utils/logger.js";
export const getSearchResults = async (req, res) => {
    try {
        const users = await searchService.getSearchResults(req.params.query);
        res.status(200).json(users);
    }
    catch (error) {
        logger.error(`Error in getSearchResults: ${error.message}`);
        res.status(500).json({ error: error.message });
    }
};
