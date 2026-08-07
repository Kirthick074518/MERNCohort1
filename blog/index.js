import express from "express";
import { addBlog, getBlogs, getBlogDetails, removeBlog } from "./blog.controller.js";
import { verifyToken } from "../auth.js";

const router = express.Router();

router.post("/create", verifyToken, addBlog);
router.get("/all", verifyToken, getBlogs);
router.get("/details/:id", verifyToken, getBlogDetails);
router.delete("/delete/:id", verifyToken, removeBlog);

export default router;
