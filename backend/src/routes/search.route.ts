import express, { Router } from "express";
import { getSearchResults } from "../controllers/search.controller.js";
import { protectRoute } from "../middleware/protectRoute.js";

const router: Router = express.Router();

router.get("/:query", protectRoute, getSearchResults);

export default router;