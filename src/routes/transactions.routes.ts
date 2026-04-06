import { Router } from "express";
import { authenticate } from "../middlewares/authenticate";
import { requireRole } from "../middlewares/requireRole";
import { validate } from "../middlewares/validate";
import { asyncHandler } from "../utils/asyncHandler";
import * as transactionController from "../controllers/transaction.controller";
import {
  createTransactionBodySchema,
  updateTransactionBodySchema,
  transactionIdParamsSchema,
  listTransactionsQuerySchema,
} from "../schemas/transaction.schemas";

const router = Router();

router.use(authenticate);

router.post(
  "/",
  requireRole("ADMIN"),
  validate(createTransactionBodySchema, "body"),
  asyncHandler(transactionController.create),
);

router.get(
  "/",
  requireRole("ADMIN", "ANALYST"),
  validate(listTransactionsQuerySchema, "query"),
  asyncHandler(transactionController.list),
);

router.put(
  "/:id",
  requireRole("ADMIN"),
  validate(transactionIdParamsSchema, "params"),
  validate(updateTransactionBodySchema, "body"),
  asyncHandler(transactionController.update),
);

router.delete(
  "/:id",
  requireRole("ADMIN"),
  validate(transactionIdParamsSchema, "params"),
  asyncHandler(transactionController.remove),
);

export default router;
