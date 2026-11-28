import dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { validarCPF, validarSenha } from "./utils/validators";

dotenv.config();

const prisma = new PrismaClient();

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} precisa estar definido para executar o seed.`);
  return value;
}

async function main() {
  const name = requiredEnv("BOOTSTRAP_ADMIN_NAME");
  const email = requiredEnv("BOOTSTRAP_ADMIN_EMAIL").toLowerCase();
  const password = requiredEnv("BOOTSTRAP_ADMIN_PASSWORD");
  const cpf = requiredEnv("BOOTSTRAP_ADMIN_CPF").replace(/\D/g, "");

  if (!validarSenha(password)) {
    throw new Error("BOOTSTRAP_ADMIN_PASSWORD precisa ter pelo menos 8 caracteres, letras e números, sem espaços.");
  }
  if (!validarCPF(cpf)) {
    throw new Error("BOOTSTRAP_ADMIN_CPF precisa ser um CPF válido.");
  }

  const admin = await prisma.user.upsert({
    where: { email },
    update: { name, role: "ADMIN" },
    create: {
      name,
      email,
      password: await bcrypt.hash(password, 10),
      cpf,
      role: "ADMIN",
    },
  });

  const courseTitle = "Fundamentos do Desenvolvimento Web";
  const existingCourse = await prisma.course.findFirst({
    where: { title: courseTitle, authorId: admin.id },
    include: { lessons: true },
  });

  if (!existingCourse) {
    await prisma.course.create({
      data: {
        title: courseTitle,
        description: "Aprenda a criar experiências digitais modernas com aulas práticas e visuais.",
        imageUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80",
        category: "Tecnologia",
        level: "Iniciante",
        duration: 8,
        authorId: admin.id,
        lessons: {
          create: [
            {
              title: "Como a web funciona",
              content: "Uma introdução visual à estrutura de páginas e aplicações web.",
              videoUrl: "",
              position: 1,
            },
          ],
        },
      },
    });
  } else if (existingCourse.lessons.length === 0) {
    await prisma.lesson.create({
      data: {
        title: "Como a web funciona",
        content: "Uma introdução visual à estrutura de páginas e aplicações web.",
        videoUrl: "",
        position: 1,
        courseId: existingCourse.id,
      },
    });
  }

  const reviewTitle = "Avaliação de demonstração";
  const existingReview = await prisma.post.findFirst({
    where: { title: reviewTitle, authorId: admin.id },
  });
  if (!existingReview) {
    await prisma.post.create({
      data: {
        title: reviewTitle,
        content: "Use esta área para compartilhar sua experiência com os cursos.",
        authorId: admin.id,
      },
    });
  }

  console.log("Seed concluído: administrador, curso e avaliação de demonstração prontos.");
}

main()
  .catch((error: unknown) => {
    console.error("Erro no seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
