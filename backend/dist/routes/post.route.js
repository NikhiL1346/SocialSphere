"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const post_controller_js_1 = require("../controllers/post.controller.js");
const protectRoute_js_1 = require("../middleware/protectRoute.js");
const router = express_1.default.Router();
router.get("/all", protectRoute_js_1.protectRoute, post_controller_js_1.getAllPosts);
router.get("/following", protectRoute_js_1.protectRoute, post_controller_js_1.getFollowingPosts);
router.get("/likes/:id", protectRoute_js_1.protectRoute, post_controller_js_1.getLikedPosts);
router.get("/user/:username", protectRoute_js_1.protectRoute, post_controller_js_1.getUserPosts);
router.post("/create", protectRoute_js_1.protectRoute, post_controller_js_1.createPost);
router.post("/like/:id", protectRoute_js_1.protectRoute, post_controller_js_1.likeUnlikePost);
router.post("/comment/:id", protectRoute_js_1.protectRoute, post_controller_js_1.commentOnPost);
router.delete("/:id", protectRoute_js_1.protectRoute, post_controller_js_1.deletePost);
router.post("/repost/:id", protectRoute_js_1.protectRoute, post_controller_js_1.rePost);
exports.default = router;
