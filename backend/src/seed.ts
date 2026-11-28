import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const alice = await prisma.user.upsert({
    where: { email: "teste.alice.20260920@example.com" },
    update: { role: "ADMIN" },
    create: {
      name: "Alice",
      email: "teste.alice.20260920@example.com",
      password: await bcrypt.hash("Teste1234", 10),
      cpf: "52998224725",
      role: "ADMIN",
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: "aluno.teste.20260920@example.com" },
    update: { role: "USER" },
    create: {
      name: "Aluno Teste",
      email: "aluno.teste.20260920@example.com",
      password: await bcrypt.hash("Aluno1234", 10),
      cpf: "12345678909",
      role: "USER",
    },
  });

  const post1 = await prisma.post.create({
    data: {
      title: "Primeiro Post",
      content: "Este é o conteúdo do primeiro post.",
      authorId: alice.id,
    },
  });

  const post2 = await prisma.post.create({
    data: {
      title: "Segundo Post",
      content: "Este é o conteúdo do segundo post.",
      authorId: bob.id,
    },
  });

  await prisma.comment.create({
    data: {
      content: "Ótimo post, parabéns!",
      postId: post1.id,
      userId: bob.id,
    },
  });

  await prisma.comment.create({
    data: {
      content: "Concordo com você!",
      postId: post2.id,
      userId: alice.id,
    },
  });
}

main()
  .then(() => console.log("Seed executado com sucesso!"))
  .catch((e) => {
    console.error("Erro no seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
