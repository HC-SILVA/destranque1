import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { prisma } from "./prisma";
import authRoutes from "./routes/auth";
import commentsRoutes from "./routes/comments";
import crudRoutes from "./routes/cruds";
import usersRoutes from "./routes/users";
import coursesRoutes from "./routes/courses";
import notificationsRoutes from "./routes/notifications";

dotenv.config();

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET precisa estar definido no ambiente.");
}

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "1mb" }));
app.use(cors({
  origin: (process.env.CORS_ORIGIN || "http://localhost:5173").split(","),
}));

app.get("/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ status: "ok" });
  } catch (error) {
    console.error("Verificação de saúde do banco falhou:", error);
    res.status(503).json({ status: "unavailable" });
  }
});

app.use("/auth", authRoutes);
app.use("/comments", commentsRoutes);
app.use("/", crudRoutes);
app.use("/users", usersRoutes);
app.use("/courses", coursesRoutes);
app.use("/notifications", notificationsRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
