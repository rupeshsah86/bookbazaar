import { prisma } from "@/lib/prisma";
import { GraphQLError } from "graphql";

type BookFilter = {
  categoryId?: string;
  author?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  search?: string;
  sortBy?: string;
};

type Ctx = { userId?: string; role?: string };

export const bookResolvers = {
  Query: {
    books: async (_: unknown, { filter, limit = 20, offset = 0 }: { filter?: BookFilter; limit?: number; offset?: number }) => {
      const where: Record<string, unknown> = {};
      if (filter?.categoryId) where.categoryId = filter.categoryId;
      if (filter?.author) where.author = { contains: filter.author, mode: "insensitive" };
      if (filter?.minPrice || filter?.maxPrice)
        where.price = { gte: filter.minPrice ?? 0, lte: filter.maxPrice ?? 999999 };
      if (filter?.minRating) where.rating = { gte: filter.minRating };
      if (filter?.search)
        where.OR = [
          { title: { contains: filter.search, mode: "insensitive" } },
          { author: { contains: filter.search, mode: "insensitive" } },
          { category: { name: { contains: filter.search, mode: "insensitive" } } },
        ];

      const orderBy: Record<string, string> =
        filter?.sortBy === "price_asc" ? { price: "asc" }
        : filter?.sortBy === "price_desc" ? { price: "desc" }
        : filter?.sortBy === "rating" ? { rating: "desc" }
        : { createdAt: "desc" };

      return prisma.book.findMany({ where, orderBy, take: limit, skip: offset, include: { category: true } });
    },
    book: (_: unknown, { id }: { id: string }) =>
      prisma.book.findUnique({ where: { id }, include: { category: true } }),
  },
  Mutation: {
    addBook: async (_: unknown, { input }: { input: Record<string, unknown> }, ctx: Ctx) => {
      if (ctx.role !== "ADMIN") throw new GraphQLError("Forbidden");
      return prisma.book.create({ data: input as never, include: { category: true } });
    },
    updateBook: async (_: unknown, { id, input }: { id: string; input: Record<string, unknown> }, ctx: Ctx) => {
      if (ctx.role !== "ADMIN") throw new GraphQLError("Forbidden");
      return prisma.book.update({ where: { id }, data: input as never, include: { category: true } });
    },
    deleteBook: async (_: unknown, { id }: { id: string }, ctx: Ctx) => {
      if (ctx.role !== "ADMIN") throw new GraphQLError("Forbidden");
      await prisma.book.delete({ where: { id } });
      return true;
    },
  },
};
