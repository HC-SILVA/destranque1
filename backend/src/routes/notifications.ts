import { Router } from "express";
import { prisma } from "../prisma";
import { authMiddleware } from "../middleware/authMiddleware";

const router = Router();

router.get("/", authMiddleware, async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: "desc" },
      take: 20
    });
    res.json(notifications);
  } catch {
    res.status(500).json({ error: "Erro ao buscar notificações" });
  }
});

router.put("/:id/read", authMiddleware, async (req, res) => {
  try {
    const notification = await prisma.notification.findFirst({
      where: { id: Number(req.params.id), userId: req.user!.id }
    });
    if (!notification) return res.status(404).json({ error: "Notificação não encontrada" });
    await prisma.notification.update({ where: { id: notification.id }, data: { read: true } });
    res.json({ message: "Notificação lida" });
  } catch {
    res.status(500).json({ error: "Erro ao atualizar notificação" });
  }
});

export default router;
