import { Router } from "express";

import {
  signMediaUpload,
} from "../controllers/media.controller.js";

const mediaRouter = Router();

mediaRouter.post("/sign", signMediaUpload);

export default mediaRouter;
