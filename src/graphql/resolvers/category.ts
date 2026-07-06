import { prisma } from "@/lib/prisma";
import { GraphQLError } from "graphql";

type Ctx = { userId?: string; role?: string };

export const categoryResolvers = {
  Query: {
    categories: () => prisma.category.findMany(),
  },
  Mutation: {
    addCategory: async (_: unknown, { name }: { name: string }, ctx: Ctx) => {
      if (ctx.role !== "ADMIN") throw new GraphQLError("Forbidden");
      return prisma.category.create({ data: { name } });
    },
    deleteCategory: async (_: unknown, { id }: { id: string }, ctx: Ctx) => {
      if (ctx.role !== "ADMIN") throw new GraphQLError("Forbidden");
      await prisma.category.delete({ where: { id } });
      return true;
    },
  },
};
