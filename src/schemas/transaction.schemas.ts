import { z } from "zod";

export const createTransactionBodySchema = z.object({
  amount: z.coerce.number().positive("Amount must be positive"),
  type: z.enum(["INCOME", "EXPENSE"]),
  category: z.string().min(1, "Category is required").max(80),
  date: z.coerce.date(),
  notes: z.string().max(2000).optional(),
});

export const updateTransactionBodySchema = createTransactionBodySchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required to update",
  });

export const transactionIdParamsSchema = z.object({
  id: z.string().uuid("Invalid transaction id"),
});

export const listTransactionsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  type: z.enum(["INCOME", "EXPENSE"]).optional(),
  category: z.string().min(1).max(80).optional(),
});

export type CreateTransactionBody = z.infer<typeof createTransactionBodySchema>;
export type UpdateTransactionBody = z.infer<typeof updateTransactionBodySchema>;
export type ListTransactionsQuery = z.infer<typeof listTransactionsQuerySchema>;
