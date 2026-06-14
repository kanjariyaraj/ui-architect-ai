import { PrismaClient } from '@prisma/client';

export { PrismaClient };

// Instantiate the Prisma Client. 
// Note: In an adapter-based environment like Prisma 7, connection details 
// are resolved dynamically from env("DATABASE_URL") or specified configuration.
export const prisma = new PrismaClient();
