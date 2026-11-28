import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { validarCPF } from "../utils/validators";
import { authMiddleware } from "../middleware/authMiddleware";
import { userService } from "../services/UserService";

const router = Router();
const prisma = new PrismaClient();

// Regex para validar email
function validarEmail(email: string): boolean {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

// Função para validar nível de senha
function validarSenha(password: string): boolean {
  // mínimo 8 caracteres, pelo menos uma letra e um número
  const regex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;
  return regex.test(password);
}

// lista todos os usuários (sem mostrar senha)
router.get("/", authMiddleware, async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const pageSize = 10;
  try {
    const users = await prisma.user.findMany({
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        name: true,
        email: true,
        cpf: true,
        posts: {
          select: {
            id: true,
            title: true,
            content: true
          }
        }
      }
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: "Erro ao buscar usuários" });
  }
});

router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await userService.findById(req.user!.id);
    if (!user) return res.status(404).json({ error: "Usuário não encontrado" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "Erro ao buscar usuário" });
  }
});

router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: Number(req.params.id) },
      select: { id: true, name: true, email: true, cpf: true }
    });
    if (!user) return res.status(404).json({ error: "Usuário não encontrado" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "Erro ao buscar usuário" });
  }
});

router.put("/me", authMiddleware, async (req, res) => {
  const { name, password, cpf } = req.body;
  if (!name || !password || !cpf) {
    return res.status(400).json({ error: "Nome, senha e CPF são obrigatórios" });
  }
  if (!validarSenha(password)) {
    return res.status(400).json({ error: "Senha deve ter no mínimo 8 caracteres e incluir letras e números" });
  }
  if (!validarCPF(cpf)) {
    return res.status(400).json({ error: "CPF inválido" });
  }

  try {
    const user = await userService.updateProfile(req.user!.id, name, password, cpf);
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "Erro ao editar usuário" });
  }
});

// cria novo usuário com validações
router.post("/", async (req, res) => {
  const { name, email, password, cpf } = req.body;

  if (!name || !email || !password || !cpf) {
    return res.status(400).json({ error: "Todos os campos são obrigatórios" });
  }

  if (!validarEmail(email)) {
    return res.status(400).json({ error: "Email inválido" });
  }

  if (!validarSenha(password)) {
    return res.status(400).json({ error: "Senha deve ter no mínimo 8 caracteres e incluir letras e números" });
  }

  if (!validarCPF(cpf)) {
    return res.status(400).json({ error: "CPF inválido" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword, cpf }
    });
    res.status(201).json({ id: user.id, name: user.name, email: user.email, cpf: user.cpf });
  } catch (error) {
    res.status(500).json({ error: "Erro ao criar usuário" });
  }
});

router.delete("/:id", authMiddleware, async (req, res) => {
  const userId = req.user!.id;
  const id = Number(req.params.id);
  if (id !== userId) {
    return res.status(403).json({ error: "Você só pode excluir seu próprio usuário" });
  }

  try {
    const user = await userService.findById(id);
    if (!user) return res.status(404).json({ error: "Usuário não encontrado" });
    await userService.deleteById(id);
    res.json({ message: "Usuário excluído com sucesso" });
  } catch (error) {
    res.status(500).json({ error: "Erro ao excluir usuário" });
  }
});

// edição de usuário autenticada
router.put("/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  const { name, password, cpf } = req.body;
  const userId = req.user!.id;

  // só pode editar o próprio usuário
  if (parseInt(id) !== userId) {
    return res.status(403).json({ error: "Você só pode editar seu próprio usuário" });
  }

  if (!name || !password || !cpf) {
    return res.status(400).json({ error: "Todos os campos são obrigatórios" });
  }

  if (!validarSenha(password)) {
    return res.status(400).json({ error: "Senha deve ter no mínimo 8 caracteres e incluir letras e números" });
  }

  if (!validarCPF(cpf)) {
    return res.status(400).json({ error: "CPF inválido" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        name,
        password: hashedPassword,
        cpf
        // email não pode ser alterado
      }
    });
    res.json({ id: updatedUser.id, name: updatedUser.name, email: updatedUser.email, cpf: updatedUser.cpf });
  } catch (error) {
    res.status(500).json({ error: "Erro ao editar usuário" });
  }
});

export default router;
