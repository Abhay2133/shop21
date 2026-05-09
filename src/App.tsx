import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, Navigate } from 'react-router-dom';
import Auth from './components/Auth';
import ConsumerView from './components/ConsumerView';
import RetailerView from './components/RetailerView';
import { User, Product, Order } from './types';

export default function App() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('shop21_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Save user to localStorage when it changes
  useEffect(() => {
    if (user) {
      localStorage.setItem('shop21_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('shop21_user');
    }
  }, [user]);

  const fetchProductsAndOrders = async () => {
    try {
      const [prodRes, ordersRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/orders')
      ]);
      const prods = await prodRes.json();
      const ords = await ordersRes.json();
      
      // format products
      const formattedProds = prods.map((p: any) => ({
        ...p,
        initialStock: p.currentStock, // map current stock
        reviews: p.reviews.map((r: any) => ({
          ...r,
          author: r.author?.name || 'Unnamed User',
          date: r.createdAt
        }))
      }));

      // format orders
      const formattedOrders = ords.map((o: any) => ({
        ...o,
        date: o.createdAt,
        retailerIds: o.items.map((i: any) => i.product.retailerId),
      }));

      setProducts(formattedProds);
      setOrders(formattedOrders);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductsAndOrders();
  }, [user]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <Routes>
      <Route path="/login" element={
        user ? <Navigate to="/" /> : 
        <Auth 
          isModal={false} 
          onLogin={(u) => { setUser(u); navigate('/'); }} 
          onCancel={() => navigate('/')}
        />
      } />
      
      <Route path="/retailer/*" element={
        user?.role === 'retailer' ? 
        <RetailerView 
          user={user} 
          onLogout={() => { setUser(null); navigate('/'); }} 
          products={products} 
          setProducts={setProducts} 
          orders={orders} 
        /> : <Navigate to="/" />
      } />
      
      <Route path="/*" element={
        user?.role === 'retailer' ? <Navigate to="/retailer" /> :
        <ConsumerView 
          user={user} 
          onLogout={() => { setUser(null); navigate('/'); }} 
          onRequestAuth={() => navigate('/login')}
          products={products} 
          setProducts={setProducts} 
          orders={orders} 
          setOrders={setOrders} 
        />
      } />
    </Routes>
  );
}

