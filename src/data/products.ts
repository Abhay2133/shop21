import { Product } from '../types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'p_1',
    retailerId: 'u_retailer1',
    name: 'Quantum X Pro Headphones',
    description: 'Industry-leading noise cancellation with spatial audio and 40-hour battery life.',
    price: 349.99,
    category: 'Audio',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=800',
    initialStock: 15,
    reviews: [
      { id: 'r1', author: 'Alex J.', rating: 5, comment: 'Best headphones I have ever used. The noise cancellation is unreal!', date: '2026-04-12T10:00:00Z' },
      { id: 'r2', author: 'Sarah M.', rating: 4, comment: 'Great sound quality, but a bit heavy for long sessions.', date: '2026-05-01T14:30:00Z' }
    ]
  },
  {
    id: 'p_2',
    retailerId: 'u_retailer1',
    name: 'Nebula Smartwatch Series 5',
    description: 'Advanced health tracking, always-on OLED display, and aerospace-grade aluminum.',
    price: 299.00,
    category: 'Wearables',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=800',
    initialStock: 8,
    reviews: [
      { id: 'r3', author: 'Michael T.', rating: 5, comment: 'Looks amazing and the health metrics are very accurate.', date: '2026-05-05T09:15:00Z' }
    ]
  },
  {
    id: 'p_3',
    retailerId: 'u_retailer2',
    name: 'AeroLite Mechanical Keyboard',
    description: 'Ultra-low profile tactile switches with customizable per-key RGB backlighting.',
    price: 159.50,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&q=80&w=800',
    initialStock: 3, // Low stock indicator test
    reviews: []
  },
  {
    id: 'p_4',
    retailerId: 'u_retailer2',
    name: 'Vanguard 4K Action Camera',
    description: 'Rugged, waterproof action camera with HyperSmooth stabilization and 5K video.',
    price: 399.99,
    category: 'Cameras',
    image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&q=80&w=800',
    initialStock: 22,
    reviews: [
      { id: 'r4', author: 'Chris H.', rating: 4, comment: 'Great video quality. Battery life could be slightly better.', date: '2026-03-22T11:45:00Z' },
      { id: 'r5', author: 'Jessica L.', rating: 5, comment: 'Took this on my scuba trip. Worked perfectly.', date: '2026-04-10T16:20:00Z' }
    ]
  },
  {
    id: 'p_5',
    retailerId: 'u_retailer1',
    name: 'Echo Pod Smart Speaker',
    description: 'Room-filling sound with intelligent voice assistant and smart home hub capabilities.',
    price: 89.99,
    category: 'Smart Home',
    image: 'https://images.unsplash.com/photo-1589003071644-24589d970eeb?auto=format&fit=crop&q=80&w=800',
    initialStock: 45,
    reviews: []
  },
  {
    id: 'p_6',
    retailerId: 'u_retailer2',
    name: 'Zenith Portable SSD 2TB',
    description: 'Lightning-fast NVMe solid state performance in a pocket-sized, drop-resistant design.',
    price: 219.00,
    category: 'Storage',
    image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&q=80&w=800',
    initialStock: 12,
    reviews: [
      { id: 'r6', author: 'David P.', rating: 5, comment: 'Super fast transfer speeds. Extremely reliable.', date: '2026-01-15T08:00:00Z' }
    ]
  }
];
