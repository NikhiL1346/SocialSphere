import express, { Router } from "express";
import { getFollowers, getFollowing } from "../controllers/connection.controller.js";
import { protectRoute } from "../middleware/protectRoute.js";

const router: Router = express.Router();

router.get("/followers/:username", protectRoute, getFollowers);
router.get("/following/:username", protectRoute, getFollowing);

export default router;