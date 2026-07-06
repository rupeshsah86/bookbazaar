import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signToken } from "@/lib/jwt";
import { GraphQLError } from "graphql";

export const authResolvers = {
  Mutation: {
    register: async (_: unknown, { input }: { input: { name: string; email: string; password: string } }) => {
      const exists = await prisma.user.findUnique({ where: { email: input.email } });
      if (exists) throw new GraphQLError("Email already in use");
      const password = await bcrypt.hash(input.password, 10);
      const user = await prisma.user.create({ data: { ...input, password } });
      const token = signToken({ userId: user.id, role: user.role });
      return { token, user };
    },
    login: async (_: unknown, { input }: { input: { email: string; password: string } }) => {
      const user = await prisma.user.findUnique({ where: { email: input.email } });
      if (!user) throw new GraphQLError("Invalid credentials");
      const valid = await bcrypt.compare(input.password, user.password);
      if (!valid) throw new GraphQLError("Invalid credentials");
      const token = signToken({ userId: user.id, role: user.role });
      return { token, user };
    },
  },
  Query: {
    me: async (_: unknown, __: unknown, ctx: { userId?: string }) => {
      if (!ctx.userId) throw new GraphQLError("Not authenticated");
      return prisma.user.findUnique({ where: { id: ctx.userId } });
    },
    users: async (_: unknown, __: unknown, ctx: { userId?: string; role?: string }) => {
      if (ctx.role !== "ADMIN") throw new GraphQLError("Forbidden");
      return prisma.user.findMany({ orderBy: { createdAt: "desc" } });
    },
  },
};
