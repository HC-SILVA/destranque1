import { Router, Request, Response } from "express";
import { body, validationResult } from "express-validator";
import { prisma } from "../prisma";
import { authMiddleware } from "../middleware/authMiddleware";

const router = Router();

// Criar comentário
router.post(
  "/",
  authMiddleware,
  [body("content").notEmpty(), body("postId").isInt()],
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { content, postId } = req.body;
    const userId = req.user!.id;

    if (!content?.trim()) {
      return res.status(400).json({ error: "O conteúdo é obrigatório" });
    }

    try {
      const post = await prisma.post.findUnique({ where: { id: Number(postId) }, include: { author: true } });
      if (!post) return res.status(404).json({ error: "Post não encontrado" });
      const comment = await prisma.comment.create({
        data: { content, postId, userId }
      });
      if (req.user!.role === "ADMIN" && post.authorId !== userId) {
        await prisma.notification.create({
          data: {
            userId: post.authorId,
            postId: post.id,
            commentId: comment.id,
            message: `O administrador respondeu à sua avaliação "${post.title}".`
          }
        });
      }
      res.status(201).json(comment);
    } catch (error) {
      res.status(500).json({ error: "Erro ao criar comentário", details: error });
    }
  }
);

// Listar comentários, opcionalmente filtrados por post
router.get("/", async (req: Request, res: Response) => {
  const postId = req.query.postId ? Number(req.query.postId) : undefined;
  const page = Math.max(Number(req.query.page) || 1, 1);
  const pageSize = 10;

  try {
    const comments = await prisma.comment.findMany({
      where: postId ? { postId } : undefined,
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { user: { select: { id: true, name: true } } }
    });
    res.json(comments);
  } catch (error) {
    res.status(500).json({ error: "Erro ao buscar comentários", details: error });
  }
});

// Buscar um comentário específico
router.get("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  try {
    const comment = await prisma.comment.findUnique({
      where: { id },
      include: { user: { select: { id: true, name: true } } }
    });
    if (!comment) return res.status(404).json({ error: "Comentário não encontrado" });
    res.json(comment);
  } catch (error) {
    res.status(500).json({ error: "Erro ao buscar comentário", details: error });
  }
});

// Editar comentário
router.put("/:id", authMiddleware, async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const { content } = req.body;
  const userId = req.user!.id;

  try {
    const comment = await prisma.comment.findUnique({ where: { id } });
    if (!comment) return res.status(404).json({ error: "Comentário não encontrado" });
    if (!content?.trim()) return res.status(400).json({ error: "O conteúdo é obrigatório" });

    if (comment.userId !== userId) {
      return res.status(403).json({ error: "Você só pode editar seus próprios comentários" });
    }

    const updated = await prisma.comment.update({
      where: { id },
      data: { content }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: "Erro ao editar comentário", details: error });
  }
});

// Deletar comentário
router.delete("/:id", authMiddleware, async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const userId = req.user!.id;

  try {
    const comment = await prisma.comment.findUnique({ where: { id } });
    if (!comment) return res.status(404).json({ error: "Comentário não encontrado" });

    if (comment.userId !== userId) {
      return res.status(403).json({ error: "Você só pode deletar seus próprios comentários" });
    }

    await prisma.comment.delete({ where: { id } });
    res.json({ message: "Comentário deletado com sucesso" });
  } catch (error) {
    res.status(500).json({ error: "Erro ao deletar comentário", details: error });
  }
});

export default router;
