import express from 'express';
import { createServer as createViteServer } from 'vite';
import { PrismaClient } from '@prisma/client';
import path from 'path';

const prisma = new PrismaClient();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // User Auth Simulation and Registration
  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    try {
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user || user.password !== password) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  });

  app.post('/api/auth/register', async (req, res) => {
    const { email, password, name, role } = req.body;
    try {
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        return res.status(400).json({ error: 'User already exists' });
      }
      const user = await prisma.user.create({
        data: { email, password, name, role },
      });
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  });

  // Get products
  app.get('/api/products', async (req, res) => {
    try {
      const products = await prisma.product.findMany({
        include: { 
          reviews: { include: { author: true } }
        },
        orderBy: { createdAt: 'desc' }
      });
      res.json(products);
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  });

  // Create product (for retailers)
  app.post('/api/products', async (req, res) => {
    const { retailerId, name, price, initialStock, category, description, image, images } = req.body;
    try {
      const product = await prisma.product.create({
        data: {
          retailerId,
          name,
          price: parseFloat(price),
          initialStock: parseInt(initialStock),
          currentStock: parseInt(initialStock),
          category,
          description,
          image,
          images: images || [],
        },
        include: { 
          reviews: { include: { author: true } }
        }
      });
      res.json(product);
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  });

  // Delete product
  app.delete('/api/products/:id', async (req, res) => {
    try {
      await prisma.product.delete({ where: { id: req.params.id } });
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  });

  // Create Order
  app.post('/api/orders', async (req, res) => {
    const { userId, total, items } = req.body;
    // items should be { productId, quantity, price }
    try {
      const order = await prisma.$transaction(async (tx) => {
        const order = await tx.order.create({
          data: {
            userId,
            total,
            status: 'pending',
            items: {
              create: items.map((item: any) => ({
                productId: item.productId,
                quantity: item.quantity,
                price: item.price
              }))
            }
          },
          include: { items: { include: { product: true } } }
        });

        // Deduct stock for each item
        for (const item of items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { currentStock: { decrement: item.quantity } }
          });
        }
        return order;
      });

      res.json(order);
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  });

  // Get orders (All if retailer, or filtered)
  app.get('/api/orders', async (req, res) => {
    try {
      const orders = await prisma.order.findMany({
        include: {
          items: { include: { product: true } },
          user: true
        },
        orderBy: { createdAt: 'desc' },
      });
      res.json(orders);
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  });

  // Add review
  app.post('/api/reviews', async (req, res) => {
    const { productId, authorId, rating, comment } = req.body;
    try {
      const review = await prisma.review.create({
        data: {
          productId,
          authorId,
          rating: parseInt(rating),
          comment
        },
        include: { author: true }
      });
      res.json(review);
    } catch (error) {
      res.status(500).json({ error: String(error) });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // for express 4
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
