import { Router } from "express";

import {
  getPosts,
  getPostById,
  createPost,
  toggleLike,
} from "../controllers/post.controller.js";

const postRouter = Router();

postRouter.get("/", getPosts);

postRouter.get("/:id", getPostById);

postRouter.post("/", createPost);

postRouter.patch("/:id/like", toggleLike);

export default postRouter;
