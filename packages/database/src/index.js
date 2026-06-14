"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = exports.PrismaClient = void 0;
const client_1 = require("@prisma/client");
Object.defineProperty(exports, "PrismaClient", { enumerable: true, get: function () { return client_1.PrismaClient; } });
// Instantiate the Prisma Client. 
// Note: In an adapter-based environment like Prisma 7, connection details 
// are resolved dynamically from env("DATABASE_URL") or specified configuration.
exports.prisma = new client_1.PrismaClient();
//# sourceMappingURL=index.js.map