import { Router } from "express";
import { validate } from "../middlewares/validate";
import { asyncHandler } from "../utils/asyncHandler";
import * as authController from "../controllers/auth.controller";
import { registerBodySchema, loginBodySchema } from "../schemas/auth.schemas";

const router = Router();

router.post("/register", validate(registerBodySchema, "body"), asyncHandler(authController.register));
router.post("/login", validate(loginBodySchema, "body"), asyncHandler(authController.login));

export default router;
