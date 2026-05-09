import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Check if our specific retailer already exists
  const existingRetailer = await prisma.user.findUnique({
    where: { email: 'retailer@example.com' },
  });

  let retailer;
  if (!existingRetailer) {
    retailer = await prisma.user.create({
      data: {
        name: 'Tech Haven',
        email: 'retailer@example.com',
        password: 'password123',
        role: 'retailer',
      },
    });
    console.log('Created retailer:', retailer.email);
  } else {
    retailer = existingRetailer;
    console.log('Retailer already exists:', retailer.email);
  }

  // Create products for this retailer with 0 stock
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.review.deleteMany({});
  await prisma.product.deleteMany({
    where: { retailerId: retailer.id },
  });

  const products = [
    {
      name: 'Wireless Gaming Mouse',
      description: 'Ultra-lightweight gaming mouse with 20k DPI sensor.',
      price: 129.99,
      category: 'Accessories',
      image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&q=80&w=800',
      images: [
        'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1615663245857-ac93bb9c551c?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1586816879360-004f5b0c51e3?auto=format&fit=crop&q=80&w=800'
      ],
      initialStock: 0,
      currentStock: 0,
    },
    {
      name: 'Mechanical Keyboard Pro',
      description: 'Tenkeyless layout with hot-swappable switches and RGB.',
      price: 149.50,
      category: 'Accessories',
      image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&q=80&w=800',
      images: [
        'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1555532538-dcb99c379a07?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&q=80&w=800'
      ],
      initialStock: 0,
      currentStock: 0,
    },
    {
      name: 'Noise Cancelling Earbuds',
      description: 'True wireless earbuds with active noise cancellation.',
      price: 199.00,
      category: 'Audio',
      image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&q=80&w=800',
      images: [
        'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1572569438065-f850e48ee000?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1606220588913-b31a29929288?auto=format&fit=crop&q=80&w=800'
      ],
      initialStock: 0,
      currentStock: 0,
    },
    {
      name: '4K Ultra-Wide Monitor',
      description: '34-inch curved gaming monitor with 144Hz refresh rate.',
      price: 699.99,
      category: 'Displays',
      image: 'https://images.unsplash.com/photo-1527443154391-507e9dc6c5cc?auto=format&fit=crop&q=80&w=800',
      images: [
        'https://images.unsplash.com/photo-1527443154391-507e9dc6c5cc?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1542393545-10f5cde2c810?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1552831388-6a0b358ef1dc?auto=format&fit=crop&q=80&w=800'
      ],
      initialStock: 0,
      currentStock: 0,
    }
  ];

  for (const productData of products) {
    const { images, ...rest } = productData;
    const p = await prisma.product.create({
      data: {
        ...rest,
        images: images || [rest.image],
        retailerId: retailer.id,
      },
    });
    console.log(`Created product: ${p.name} (Stock: ${p.currentStock})`);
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
