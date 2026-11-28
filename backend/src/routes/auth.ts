import { Router, Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../prisma";

import { body, validationResult } from "express-validator";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { validarCPF, validarSenha } from "../utils/validators";

const router = Router();

// Cadastro de usuário
router.post(
  "/register",
  [
    body("name").trim().notEmpty(),
    body("email").isEmail(),
    body("password").custom((password) => validarSenha(password)),
    body("cpf").custom((cpf) => validarCPF(cpf)),
  ],
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: "Dados inválidos", errors: errors.array() });
    }

    const name = String(req.body.name).trim();
    const email = String(req.body.email).trim().toLowerCase();
    const password = String(req.body.password);
    const cpf = String(req.body.cpf).replace(/\D/g, "");

    try {
      const existingUser = await prisma.user.findFirst({
        where: { OR: [{ email }, { cpf }] },
        select: { email: true, cpf: true },
      });
      if (existingUser) {
        const field = existingUser.email === email ? "Email" : "CPF";
        return res.status(400).json({ message: `${field} já cadastrado` });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const user = await prisma.user.create({
        data: { name, email, password: hashedPassword, cpf },
      });

      res.status(201).json({
        message: "Usuário cadastrado com sucesso",
        user: { id: user.id, name: user.name, email: user.email, cpf: user.cpf }
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        return res.status(409).json({ message: "Email ou CPF já cadastrado" });
      }
      console.error("Erro ao cadastrar usuário:", error);
      res.status(500).json({ message: "Erro ao cadastrar usuário" });
    }
  }
);

// Login de usuário
router.post(
  "/login",
  [body("email").isEmail(), body("password").notEmpty()],
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: "Dados inválidos", errors: errors.array() });
    }

    const email = String(req.body.email).trim().toLowerCase();
    const password = String(req.body.password);

    try {
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        return res.status(404).json({ message: "Usuário não encontrado" });
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({ message: "Senha incorreta" });
      }

      const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET!, {
        expiresIn: "1h",
      });

      res.json({
        message: "Login bem-sucedido",
        token,
        user: { id: user.id, name: user.name, email: user.email, cpf: user.cpf, role: user.role }
      });
    } catch (error) {
      console.error("Erro ao fazer login:", error);
      res.status(500).json({ message: "Erro ao fazer login" });
    }
  }
);

export default router;
