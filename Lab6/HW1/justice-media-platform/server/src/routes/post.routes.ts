import { Router } from "express";

import {
  getPosts,
  createPost,
  toggleLike,
} from "../controllers/post.controller.js";

const postRouter = Router();

postRouter.get("/", getPosts);

postRouter.post("/", createPost);

postRouter.patch("/:id/like", toggleLike);

export default postRouter;
