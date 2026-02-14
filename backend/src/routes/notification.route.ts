import express, { Router } from "express";
import { deleteNotifications, getNotifications } from "../controllers/notification.controller.js";
import { protectRoute } from "../middleware/protectRoute.js";

const router: Router = express.Router();

router.get("/", protectRoute, getNotifications);
router.delete("/", protectRoute, deleteNotifications);

export default router;
