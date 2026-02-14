import { Request, Response } from "express";
import authService from "../services/auth.service.js";
import logger from "../utils/logger.js";

export const signup = async (req: Request, res: Response) => {
	try {
		const user = await authService.signup(req.body, res);
		logger.info(`User signed up: ${user.username}`);
		res.status(201).json(user);
	} catch (error: any) {
		logger.error(`Error in signup controller: ${error.message}`);
		res.status(400).json({ error: error.message || "Internal Server Error" });
	}
};

export const login = async (req: Request, res: Response) => {
	try {
		const { username, password } = req.body;
		const user = await authService.login(username, password, res);
		logger.info(`User logged in: ${user.username}`);
		res.status(200).json(user);
	} catch (error: any) {
		logger.error(`Error in login controller: ${error.message}`);
		res.status(400).json({ error: error.message || "Internal Server Error" });
	}
};

export const logout = async (req: Request, res: Response) => {
	try {
		res.cookie("jwt", "", { maxAge: 0 });
		logger.info("User logged out");
		res.status(200).json({ message: "Logged out successfully" });
	} catch (error: any) {
		logger.error(`Error in logout controller: ${error.message}`);
		res.status(500).json({ error: "Internal Server Error" });
	}
};

export const getMe = async (req: Request, res: Response) => {
	try {
		const user = await authService.getMe(req.user?._id as string);
		res.status(200).json(user);
	} catch (error: any) {
		logger.error(`Error in getMe controller: ${error.message}`);
		res.status(500).json({ error: "Internal Server Error" });
	}
};
