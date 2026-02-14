import User from "../models/user.model.js";
import jwt from "jsonwebtoken";
import logger from "../utils/logger.js";
import { Request, Response, NextFunction } from "express";

export const protectRoute = async (req: Request, res: Response, next: NextFunction) => {
	try {
		const token = req.cookies.jwt;
		if (!token) {
			return res.status(401).json({ error: "Unauthorized: No Token Provided" });
		}

		const decoded: any = jwt.verify(token, process.env.JWT_SECRET as string);

		if (!decoded) {
			return res.status(401).json({ error: "Unauthorized: Invalid Token" });
		}

		const user = await User.findById(decoded.userId).select("-password");

		if (!user) {
			return res.status(404).json({ error: "User not found" });
		}

		req.user = user as any;
		next();
	} catch (err: any) {
		logger.error(`Error in protectRoute middleware: ${err.message}`);
		return res.status(500).json({ error: "Internal Server Error" });
	}
};
