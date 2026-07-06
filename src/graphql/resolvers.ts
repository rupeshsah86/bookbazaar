import { authResolvers } from "./resolvers/auth";
import { bookResolvers } from "./resolvers/book";
import { categoryResolvers } from "./resolvers/category";
import { cartResolvers } from "./resolvers/cart";
import { orderResolvers } from "./resolvers/order";

export const resolvers = {
  Query: {
    ...authResolvers.Query,
    ...bookResolvers.Query,
    ...categoryResolvers.Query,
    ...cartResolvers.Query,
    ...orderResolvers.Query,
  },
  Mutation: {
    ...authResolvers.Mutation,
    ...bookResolvers.Mutation,
    ...categoryResolvers.Mutation,
    ...cartResolvers.Mutation,
    ...orderResolvers.Mutation,
  },
};
