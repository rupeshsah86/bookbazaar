import { defineConfig } from "prisma/config";

export default defineConfig({
  datasource: {
    url: "postgresql://rupeshmacbook@localhost:5432/bookbazaar?host=/tmp",
  },
});
