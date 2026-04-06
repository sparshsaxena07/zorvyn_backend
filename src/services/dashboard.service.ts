import { prisma } from "../utils/prisma";

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export async function getDashboardSummary() {
  const [incomeAgg, expenseAgg, categoryGroups, recentTransactions] = await Promise.all([
    prisma.transaction.aggregate({
      where: { type: "INCOME" },
      _sum: { amount: true },
    }),
    prisma.transaction.aggregate({
      where: { type: "EXPENSE" },
      _sum: { amount: true },
    }),
    prisma.transaction.groupBy({
      by: ["category"],
      _sum: { amount: true },
    }),
    prisma.transaction.findMany({
      orderBy: { date: "desc" },
      take: 5,
    }),
  ]);

  const totalIncome = roundMoney(incomeAgg._sum.amount ?? 0);
  const totalExpense = roundMoney(expenseAgg._sum.amount ?? 0);
  const netBalance = roundMoney(totalIncome - totalExpense);

  const categoryTotals = categoryGroups
    .map((row) => ({
      category: row.category,
      sum: roundMoney(row._sum.amount ?? 0),
    }))
    .sort((a, b) => b.sum - a.sum);

  return {
    totalIncome,
    totalExpense,
    netBalance,
    categoryTotals,
    recentTransactions,
  };
}
