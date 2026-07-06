import { prisma } from "@/lib/prisma";
import { GraphQLError } from "graphql";
import { createId } from "@paralleldrive/cuid2";

type Ctx = { userId?: string };

const cartInclude = { items: { include: { book: { include: { category: true } } } } };

async function getOrCreateCart(userId: string) {
  const existing = await prisma.cart.findUnique({ where: { userId }, include: cartInclude });
  if (existing) return existing;
  const id = createId();
  // ON CONFLICT ensures no duplicate even under concurrent requests
  await prisma.$executeRaw`INSERT INTO "Cart" (id, "userId") VALUES (${id}, ${userId}) ON CONFLICT ("userId") DO NOTHING`;
  return prisma.cart.findUnique({ where: { userId }, include: cartInclude });
}

function cartWithTotal(cart: { items: { quantity: number; book: { price: number } }[] } & Record<string, unknown>) {
  const total = cart.items.reduce((s: number, i: { quantity: number; book: { price: number } }) => s + i.quantity * i.book.price, 0);
  return { ...cart, total };
}

export const cartResolvers = {
  Query: {
    myCart: async (_: unknown, __: unknown, ctx: Ctx) => {
      if (!ctx.userId) throw new GraphQLError("Not authenticated");
      const cart = await getOrCreateCart(ctx.userId);
      return cartWithTotal(cart as never);
    },
  },
  Mutation: {
    addToCart: async (_: unknown, { bookId, quantity }: { bookId: string; quantity: number }, ctx: Ctx) => {
      if (!ctx.userId) throw new GraphQLError("Not authenticated");
      const cart = await getOrCreateCart(ctx.userId);
      const cartId = (cart as { id: string }).id;
      const existing = await prisma.cartItem.findFirst({ where: { cartId, bookId } });
      if (existing) {
        await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: existing.quantity + quantity } });
      } else {
        await prisma.cartItem.create({ data: { cartId, bookId, quantity } });
      }
      const updated = await prisma.cart.findUnique({ where: { id: cartId }, include: cartInclude });
      return cartWithTotal(updated as never);
    },
    updateCartItem: async (_: unknown, { cartItemId, quantity }: { cartItemId: string; quantity: number }, ctx: Ctx) => {
      if (!ctx.userId) throw new GraphQLError("Not authenticated");
      await prisma.cartItem.update({ where: { id: cartItemId }, data: { quantity } });
      const cart = await getOrCreateCart(ctx.userId);
      return cartWithTotal(cart as never);
    },
    removeFromCart: async (_: unknown, { cartItemId }: { cartItemId: string }, ctx: Ctx) => {
      if (!ctx.userId) throw new GraphQLError("Not authenticated");
      await prisma.cartItem.delete({ where: { id: cartItemId } });
      const cart = await getOrCreateCart(ctx.userId);
      return cartWithTotal(cart as never);
    },
    clearCart: async (_: unknown, __: unknown, ctx: Ctx) => {
      if (!ctx.userId) throw new GraphQLError("Not authenticated");
      const cart = await prisma.cart.findUnique({ where: { userId: ctx.userId } });
      if (cart) await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
      return true;
    },
  },
};
