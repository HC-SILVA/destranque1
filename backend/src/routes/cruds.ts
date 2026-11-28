import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authMiddleware } from "../middleware/authMiddleware";

const router = Router();
const prisma = new PrismaClient();

router.get("/posts", authMiddleware, async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const pageSize = 10;
  try {
    const posts = await prisma.post.findMany({
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { id: "desc" },
      select: {
        id: true,
        title: true,
        content: true,
        author: {
          select: {
            id: true,
            name: true,
            cpf: true
          }
        }
      }
    });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: "Erro ao buscar posts" });
  }
});

router.get("/posts/:id", authMiddleware, async (req, res) => {
  try {
    const post = await prisma.post.findUnique({
      where: { id: Number(req.params.id) },
      include: { author: true }
    });
    if (!post) return res.status(404).json({ error: "Post não encontrado" });
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: "Erro ao buscar post" });
  }
});

router.post("/posts", authMiddleware, async (req, res) => {
  const { title, content } = req.body;
  const authorId = req.user!.id;

  if (!title || !content) {
    return res.status(400).json({ error: "Título e conteúdo são obrigatórios" });
  }

  try {
    const post = await prisma.post.create({
      data: { title, content, authorId }
    });
    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ error: "Erro ao criar post" });
  }
});

router.put("/posts/:id", authMiddleware, async (req, res) => {
  const id = Number(req.params.id);
  const { title, content } = req.body;
  const userId = req.user!.id;

  try {
    if (!title || !content) {
      return res.status(400).json({ error: "Título e conteúdo são obrigatórios" });
    }
    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) return res.status(404).json({ error: "Post não encontrado" });
    if (post.authorId !== userId) {
      return res.status(403).json({ error: "Você só pode editar seus próprios posts" });
    }

    const updated = await prisma.post.update({
      where: { id },
      data: { title, content }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: "Erro ao editar post" });
  }
});

router.delete("/posts/:id", authMiddleware, async (req, res) => {
  const id = Number(req.params.id);
  const userId = req.user!.id;

  try {
    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) return res.status(404).json({ error: "Post não encontrado" });
    if (post.authorId !== userId) {
      return res.status(403).json({ error: "Você só pode excluir seus próprios posts" });
    }

    await prisma.post.delete({ where: { id } });
    res.json({ message: "Post excluído com sucesso" });
  } catch (error) {
    res.status(500).json({ error: "Erro ao excluir post" });
  }
});

export default router;
