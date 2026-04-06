import { Router } from "express";
import authRoutes from "./auth.routes";
import usersRoutes from "./users.routes";
import transactionsRoutes from "./transactions.routes";
import dashboardRoutes from "./dashboard.routes";

const api = Router();

api.use("/auth", authRoutes);
api.use("/users", usersRoutes);
api.use("/transactions", transactionsRoutes);
api.use("/dashboard", dashboardRoutes);

export default api;
