import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
const users = await db.user.findMany({ select: { email: true, role: true, name: true } });
console.log(JSON.stringify(users));
await db.$disconnect();
