import { Router } from "express";
import { authenticate } from "../middlewares/authenticate";
import { asyncHandler } from "../utils/asyncHandler";
import * as userController from "../controllers/user.controller";

const router = Router();

router.use(authenticate);
router.get("/me", asyncHandler(userController.me));

export default router;
