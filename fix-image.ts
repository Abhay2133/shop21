import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.product.updateMany({
    where: { name: 'Noise Cancelling Earbuds' },
    data: {
      image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&q=80&w=800' // Better earbuds image
    }
  });
  console.log('Fixed earbuds image in database');
}

main().finally(async () => await prisma.$disconnect());
