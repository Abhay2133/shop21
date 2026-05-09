import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const retailer = await prisma.user.findUnique({
    where: { email: 'retailer@example.com' },
  });

  if (!retailer) {
    console.log('Retailer not found!');
    return;
  }

  const products = await prisma.product.findMany({
    where: { retailerId: retailer.id }
  });

  for (const product of products) {
    const randomStock = Math.floor(Math.random() * 50) + 10; // Random stock between 10 and 59
    await prisma.product.update({
      where: { id: product.id },
      data: {
        initialStock: product.initialStock + randomStock,
        currentStock: product.currentStock + randomStock,
      }
    });
    console.log(`Updated ${product.name} with +${randomStock} stock. New current stock: ${product.currentStock + randomStock}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
