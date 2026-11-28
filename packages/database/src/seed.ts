import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

async function main() {
  const kbPath = path.resolve(__dirname, '../../../data/knowledge-base.json');
  if (!fs.existsSync(kbPath)) {
    console.error('Knowledge base JSON not found!');
    return;
  }

  const rawData = fs.readFileSync(kbPath, 'utf8');
  const resources = JSON.parse(rawData);

  console.log(`Seeding ${resources.length} resources...`);

  for (const res of resources) {
    try {
      // Find or create category
      const category = await prisma.category.upsert({
        where: { name: res.category },
        update: {},
        create: { name: res.category },
      });

      // Create resource
      await prisma.resource.create({
        data: {
          name: res.name,
          url: res.website,
          description: res.description,
          categoryId: category.id,
          // Basic heuristic scoring for seed
          score: 75.0,
          popularity: 60.0,
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`Error seeding resource ${res.name}:`, message);
    }
  }

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
