import { ApolloServer } from "@apollo/server";
import { typeDefs } from "@/graphql/schema";
import { resolvers } from "@/graphql/resolvers";
import { verifyToken } from "@/lib/jwt";
import { NextRequest, NextResponse } from "next/server";

const server = new ApolloServer({ typeDefs, resolvers });
await server.start();

async function handler(req: NextRequest) {
  const auth = req.headers.get("authorization") || "";
  const token = auth.replace("Bearer ", "");
  const payload = token ? verifyToken(token) : null;
  const context = { userId: payload?.userId, role: payload?.role };

  const body = await req.json();

  const result = await server.executeOperation(
    { query: body.query, variables: body.variables, operationName: body.operationName },
    { contextValue: context }
  );

  // @ts-expect-error Apollo result shape
  const data = result.body?.singleResult ?? result;
  return NextResponse.json(data);
}

export { handler as GET, handler as POST };
