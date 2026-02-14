import notificationService from "../services/notification.service.js";
import logger from "../utils/logger.js";
export const getNotifications = async (req, res) => {
    try {
        const notifications = await notificationService.getNotifications(req.user?._id);
        res.status(200).json(notifications);
    }
    catch (error) {
        logger.error(`Error in getNotifications function: ${error.message}`);
        res.status(500).json({ error: "Internal Server Error" });
    }
};
export const deleteNotifications = async (req, res) => {
    try {
        const result = await notificationService.deleteNotifications(req.user?._id);
        logger.info(`User ${req.user?.username} deleted their notifications`);
        res.status(200).json(result);
    }
    catch (error) {
        logger.error(`Error in deleteNotifications function: ${error.message}`);
        res.status(500).json({ error: "Internal Server Error" });
    }
};
