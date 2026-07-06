import { prisma } from "@/lib/prisma";
import { GraphQLError } from "graphql";
import Razorpay from "razorpay";
import crypto from "crypto";

type Ctx = { userId?: string; role?: string };

const IS_MOCK = !process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID === "MOCK";

const razorpay = IS_MOCK
  ? null
  : new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });

const orderInclude = {
  user: true,
  items: { include: { book: { include: { category: true } } } },
  payment: true,
};

export const orderResolvers = {
  Query: {
    myOrders: async (_: unknown, __: unknown, ctx: Ctx) => {
      if (!ctx.userId) throw new GraphQLError("Not authenticated");
      return prisma.order.findMany({ where: { userId: ctx.userId }, include: orderInclude, orderBy: { createdAt: "desc" } });
    },
    order: async (_: unknown, { id }: { id: string }, ctx: Ctx) => {
      if (!ctx.userId) throw new GraphQLError("Not authenticated");
      return prisma.order.findUnique({ where: { id }, include: orderInclude });
    },
    allOrders: async (_: unknown, __: unknown, ctx: Ctx) => {
      if (ctx.role !== "ADMIN") throw new GraphQLError("Forbidden");
      return prisma.order.findMany({ include: orderInclude, orderBy: { createdAt: "desc" } });
    },
  },
  Mutation: {
    placeOrder: async (_: unknown, __: unknown, ctx: Ctx) => {
      if (!ctx.userId) throw new GraphQLError("Not authenticated");

      const cart = await prisma.cart.findUnique({
        where: { userId: ctx.userId },
        include: { items: { include: { book: true } } },
      });
      if (!cart || cart.items.length === 0) throw new GraphQLError("Cart is empty");

      const totalAmount = cart.items.reduce((s, i) => s + i.quantity * i.book.price, 0);

      const order = await prisma.order.create({
        data: {
          userId: ctx.userId,
          totalAmount,
          items: {
            create: cart.items.map((i) => ({ bookId: i.bookId, quantity: i.quantity, price: i.book.price })),
          },
        },
      });

      // Mock mode — skip real Razorpay call
      if (IS_MOCK) {
        const mockRzpId = `mock_order_${order.id}`;
        await prisma.payment.create({
          data: { orderId: order.id, razorpayOrderId: mockRzpId, amount: totalAmount },
        });
        return { razorpayOrderId: mockRzpId, amount: Math.round(totalAmount * 100), currency: "INR", orderId: order.id };
      }

      let rzpOrder;
      try {
        rzpOrder = await razorpay!.orders.create({
          amount: Math.round(totalAmount * 100),
          currency: "INR",
          receipt: order.id,
        });
      } catch (err: unknown) {
        await prisma.orderItem.deleteMany({ where: { orderId: order.id } });
        await prisma.order.delete({ where: { id: order.id } });
        const msg = err instanceof Error ? err.message : JSON.stringify(err);
        throw new GraphQLError(`Payment gateway error: ${msg}`);
      }

      await prisma.payment.create({
        data: { orderId: order.id, razorpayOrderId: rzpOrder.id, amount: totalAmount },
      });

      return { razorpayOrderId: rzpOrder.id, amount: Math.round(totalAmount * 100), currency: "INR", orderId: order.id };
    },

    verifyPayment: async (
      _: unknown,
      { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature }: {
        orderId: string; razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string;
      },
      ctx: Ctx
    ) => {
      if (!ctx.userId) throw new GraphQLError("Not authenticated");

      // Mock mode — skip signature verification
      if (IS_MOCK || razorpayOrderId.startsWith("mock_order_")) {
        await prisma.payment.update({ where: { orderId }, data: { razorpayPaymentId, status: "SUCCESS" } });
        const order = await prisma.order.update({
          where: { id: orderId },
          data: { status: "CONFIRMED" },
          include: orderInclude,
        });
        await prisma.cartItem.deleteMany({ where: { cart: { userId: ctx.userId } } });
        return order;
      }

      const body = razorpayOrderId + "|" + razorpayPaymentId;
      const expectedSig = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!).update(body).digest("hex");
      if (expectedSig !== razorpaySignature) throw new GraphQLError("Payment verification failed");

      await prisma.payment.update({ where: { orderId }, data: { razorpayPaymentId, status: "SUCCESS" } });
      const order = await prisma.order.update({
        where: { id: orderId },
        data: { status: "CONFIRMED" },
        include: orderInclude,
      });
      await prisma.cartItem.deleteMany({ where: { cart: { userId: ctx.userId } } });
      return order;
    },

    updateOrderStatus: async (_: unknown, { orderId, status }: { orderId: string; status: string }, ctx: Ctx) => {
      if (ctx.role !== "ADMIN") throw new GraphQLError("Forbidden");
      return prisma.order.update({ where: { id: orderId }, data: { status: status as never }, include: orderInclude });
    },
  },
};
