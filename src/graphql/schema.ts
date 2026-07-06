import { gql } from "graphql-tag";

export const typeDefs = gql`
  enum Role {
    CUSTOMER
    ADMIN
  }

  enum OrderStatus {
    PENDING
    CONFIRMED
    SHIPPED
    DELIVERED
    CANCELLED
  }

  enum PaymentStatus {
    PENDING
    SUCCESS
    FAILED
  }

  type User {
    id: ID!
    name: String!
    email: String!
    role: Role!
    createdAt: String!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type Category {
    id: ID!
    name: String!
  }

  type Book {
    id: ID!
    title: String!
    author: String!
    description: String!
    price: Float!
    imageUrl: String!
    stock: Int!
    rating: Float!
    category: Category!
    createdAt: String!
  }

  type CartItem {
    id: ID!
    book: Book!
    quantity: Int!
  }

  type Cart {
    id: ID!
    items: [CartItem!]!
    total: Float!
  }

  type OrderItem {
    id: ID!
    book: Book!
    quantity: Int!
    price: Float!
  }

  type Order {
    id: ID!
    user: User!
    items: [OrderItem!]!
    totalAmount: Float!
    status: OrderStatus!
    createdAt: String!
    payment: Payment
  }

  type Payment {
    id: ID!
    razorpayOrderId: String!
    razorpayPaymentId: String
    amount: Float!
    status: PaymentStatus!
    createdAt: String!
  }

  type RazorpayOrder {
    razorpayOrderId: String!
    amount: Int!
    currency: String!
    orderId: String!
  }

  input RegisterInput {
    name: String!
    email: String!
    password: String!
  }

  input LoginInput {
    email: String!
    password: String!
  }

  input BookInput {
    title: String!
    author: String!
    description: String!
    price: Float!
    imageUrl: String!
    stock: Int!
    categoryId: ID!
  }

  input BookFilter {
    categoryId: ID
    author: String
    minPrice: Float
    maxPrice: Float
    minRating: Float
    search: String
    sortBy: String
  }

  type Query {
    me: User
    users: [User!]!
    categories: [Category!]!
    books(filter: BookFilter, limit: Int, offset: Int): [Book!]!
    book(id: ID!): Book
    myCart: Cart
    myOrders: [Order!]!
    order(id: ID!): Order
    allOrders: [Order!]!
  }

  type Mutation {
    register(input: RegisterInput!): AuthPayload!
    login(input: LoginInput!): AuthPayload!
    addCategory(name: String!): Category!
    deleteCategory(id: ID!): Boolean!
    addBook(input: BookInput!): Book!
    updateBook(id: ID!, input: BookInput!): Book!
    deleteBook(id: ID!): Boolean!
    addToCart(bookId: ID!, quantity: Int!): Cart!
    updateCartItem(cartItemId: ID!, quantity: Int!): Cart!
    removeFromCart(cartItemId: ID!): Cart!
    clearCart: Boolean!
    placeOrder: RazorpayOrder!
    verifyPayment(
      orderId: String!
      razorpayOrderId: String!
      razorpayPaymentId: String!
      razorpaySignature: String!
    ): Order!
    updateOrderStatus(orderId: ID!, status: OrderStatus!): Order!
  }
`;
