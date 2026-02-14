import { Request, Response } from "express";
import notificationService from "../services/notification.service.js";
import logger from "../utils/logger.js";

export const getNotifications = async (req: Request, res: Response) => {
	try {
		const notifications = await notificationService.getNotifications(req.user?._id as string);
		res.status(200).json(notifications);
	} catch (error: any) {
		logger.error(`Error in getNotifications function: ${error.message}`);
		res.status(500).json({ error: "Internal Server Error" });
	}
};

export const deleteNotifications = async (req: Request, res: Response) => {
	try {
		const result = await notificationService.deleteNotifications(req.user?._id as string);
		logger.info(`User ${req.user?.username} deleted their notifications`);
		res.status(200).json(result);
	} catch (error: any) {
		logger.error(`Error in deleteNotifications function: ${error.message}`);
		res.status(500).json({ error: "Internal Server Error" });
	}
};
