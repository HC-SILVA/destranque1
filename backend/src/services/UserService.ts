import bcrypt from "bcryptjs";
import { prisma } from "../prisma";

export class UserService {
  async findById(id: number) {
    return prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, cpf: true }
    });
  }

  async updateProfile(id: number, name: string, password: string, cpf: string) {
    return prisma.user.update({
      where: { id },
      data: { name, password: await bcrypt.hash(password, 10), cpf },
      select: { id: true, name: true, email: true, cpf: true }
    });
  }

  async deleteById(id: number) {
    return prisma.user.delete({ where: { id } });
  }
}

export const userService = new UserService();
