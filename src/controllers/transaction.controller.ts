import type { Request, Response } from "express";
import * as transactionService from "../services/transaction.service";
import type {
  CreateTransactionBody,
  UpdateTransactionBody,
  ListTransactionsQuery,
} from "../schemas/transaction.schemas";

export async function create(req: Request, res: Response): Promise<void> {
  const body = req.body as CreateTransactionBody;
  const transaction = await transactionService.createTransaction(body);
  res.status(201).json({ success: true, data: transaction });
}

export async function list(req: Request, res: Response): Promise<void> {
  const query = req.query as unknown as ListTransactionsQuery;
  const result = await transactionService.listTransactions(query);
  res.json({ success: true, data: result });
}

export async function update(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const body = req.body as UpdateTransactionBody;
  const transaction = await transactionService.updateTransaction(id, body);
  res.json({ success: true, data: transaction });
}

export async function remove(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  await transactionService.deleteTransaction(id);
  res.status(204).send();
}
