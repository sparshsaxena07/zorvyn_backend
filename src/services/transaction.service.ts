import type { Prisma, TransactionType } from "@prisma/client";
import { AppError } from "../utils/appError";
import { prisma } from "../utils/prisma";
import type {
  CreateTransactionBody,
  UpdateTransactionBody,
  ListTransactionsQuery,
} from "../schemas/transaction.schemas";

export async function createTransaction(data: CreateTransactionBody) {
  return prisma.transaction.create({
    data: {
      amount: data.amount,
      type: data.type as TransactionType,
      category: data.category.trim(),
      date: data.date,
      notes: data.notes?.trim() || null,
    },
  });
}

export async function listTransactions(query: ListTransactionsQuery) {
  const { page, limit, type, category } = query;
  const where: Prisma.TransactionWhereInput = {};
  if (type) where.type = type;
  if (category) where.category = category;

  const [items, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      orderBy: { date: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.transaction.count({ where }),
  ]);

  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 0,
    },
  };
}

export async function updateTransaction(id: string, data: UpdateTransactionBody) {
  const existing = await prisma.transaction.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Transaction not found", 404);
  }

  const patch: Prisma.TransactionUpdateInput = {};
  if (data.amount !== undefined) patch.amount = data.amount;
  if (data.type !== undefined) patch.type = data.type as TransactionType;
  if (data.category !== undefined) patch.category = data.category.trim();
  if (data.date !== undefined) patch.date = data.date;
  if (data.notes !== undefined) patch.notes = data.notes?.trim() ?? null;

  return prisma.transaction.update({
    where: { id },
    data: patch,
  });
}

export async function deleteTransaction(id: string) {
  const existing = await prisma.transaction.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Transaction not found", 404);
  }
  await prisma.transaction.delete({ where: { id } });
}
