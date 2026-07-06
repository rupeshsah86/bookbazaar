import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: "postgresql://rupeshmacbook@localhost:5432/bookbazaar?host=/tmp",
});
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const prisma = new PrismaClient({ adapter } as any);

async function main() {
  const categories = await Promise.all(
    ["Fiction", "Non-Fiction", "Science", "Technology", "History", "Self-Help"].map((name) =>
      prisma.category.upsert({ where: { name }, update: {}, create: { name } })
    )
  );

  const admin = await prisma.user.upsert({
    where: { email: "admin@bookbazaar.com" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@bookbazaar.com",
      password: await bcrypt.hash("admin123", 10),
      role: "ADMIN",
    },
  });

  await prisma.user.upsert({
    where: { email: "user@bookbazaar.com" },
    update: {},
    create: {
      name: "Test User",
      email: "user@bookbazaar.com",
      password: await bcrypt.hash("user123", 10),
      role: "CUSTOMER",
    },
  });

  const books = [
    { title: "The Great Gatsby", author: "F. Scott Fitzgerald", description: "A story of the Jazz Age in America.", price: 299, imageUrl: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400", stock: 50, rating: 4.5, categoryId: categories[0].id },
    { title: "Clean Code", author: "Robert C. Martin", description: "A handbook of agile software craftsmanship.", price: 799, imageUrl: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400", stock: 30, rating: 4.8, categoryId: categories[3].id },
    { title: "Sapiens", author: "Yuval Noah Harari", description: "A brief history of humankind.", price: 599, imageUrl: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=400", stock: 40, rating: 4.7, categoryId: categories[4].id },
    { title: "Atomic Habits", author: "James Clear", description: "An easy way to build good habits.", price: 499, imageUrl: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400", stock: 60, rating: 4.9, categoryId: categories[5].id },
    { title: "A Brief History of Time", author: "Stephen Hawking", description: "Landmark exploration of universe origins.", price: 399, imageUrl: "https://images.unsplash.com/photo-1614332287897-cdc485fa562d?w=400", stock: 25, rating: 4.6, categoryId: categories[2].id },
  ];

  for (const book of books) {
    await prisma.book.create({ data: book });
  }

  console.log("✅ Seed complete — Admin:", admin.email, "/ admin123");
}

main().catch(console.error).finally(() => prisma.$disconnect());
