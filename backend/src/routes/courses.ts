import { Router } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../prisma";
import { adminMiddleware, authMiddleware } from "../middleware/authMiddleware";

const router = Router();
const pageSize = 9;

router.get("/", authMiddleware, async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  try {
    const courses = await prisma.course.findMany({
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: "desc" },
      include: { author: { select: { id: true, name: true } }, lessons: true }
    });
    res.json(courses);
  } catch {
    res.status(500).json({ error: "Erro ao buscar cursos" });
  }
});

router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const course = await prisma.course.findUnique({
      where: { id: Number(req.params.id) },
      include: { author: { select: { id: true, name: true } }, lessons: { orderBy: { position: "asc" } } }
    });
    if (!course) return res.status(404).json({ error: "Curso não encontrado" });
    res.json(course);
  } catch {
    res.status(500).json({ error: "Erro ao buscar curso" });
  }
});

router.get("/:id/enrollment", authMiddleware, async (req, res) => {
  const courseId = Number(req.params.id);
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: req.user!.id, courseId } }
  });
  res.json({ enrolled: Boolean(enrollment) });
});

router.post("/:id/enroll", authMiddleware, async (req, res) => {
  if (req.user!.role !== "USER") {
    return res.status(403).json({ error: "Apenas alunos podem se matricular em cursos" });
  }
  const courseId = Number(req.params.id);
  try {
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) return res.status(404).json({ error: "Curso não encontrado" });
    const enrollment = await prisma.enrollment.create({ data: { userId: req.user!.id, courseId } });
    res.status(201).json(enrollment);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return res.status(409).json({ error: "Aluno já matriculado neste curso" });
    }
    res.status(500).json({ error: "Erro ao realizar matrícula" });
  }
});

router.post("/", authMiddleware, adminMiddleware, async (req, res) => {
  const { title, description, imageUrl, category, level, duration, lessons = [] } = req.body;
  if (!title || !description || !imageUrl || !category || !level || !Number(duration)) {
    return res.status(400).json({ error: "Preencha todos os campos do curso" });
  }
  try {
    const course = await prisma.course.create({
      data: {
        title, description, imageUrl, category, level, duration: Number(duration), authorId: req.user!.id,
        lessons: { create: lessons.map((lesson: { title: string; content: string; videoUrl: string; position: number }, index: number) => ({ ...lesson, position: lesson.position || index + 1 })) }
      },
      include: { lessons: true }
    });
    res.status(201).json(course);
  } catch {
    res.status(500).json({ error: "Erro ao criar curso" });
  }
});

router.put("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  const id = Number(req.params.id);
  const { title, description, imageUrl, category, level, duration } = req.body;
  try {
    const course = await prisma.course.findUnique({ where: { id } });
    if (!course) return res.status(404).json({ error: "Curso não encontrado" });
    const updated = await prisma.course.update({ where: { id }, data: { title, description, imageUrl, category, level, duration: Number(duration) } });
    res.json(updated);
  } catch {
    res.status(500).json({ error: "Erro ao editar curso" });
  }
});

router.delete("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  const id = Number(req.params.id);
  try {
    const course = await prisma.course.findUnique({ where: { id } });
    if (!course) return res.status(404).json({ error: "Curso não encontrado" });
    if (course.authorId !== req.user!.id) return res.status(403).json({ error: "Você só pode excluir seus próprios cursos" });
    await prisma.course.delete({ where: { id } });
    res.json({ message: "Curso excluído com sucesso" });
  } catch {
    res.status(500).json({ error: "Erro ao excluir curso" });
  }
});

export default router;
