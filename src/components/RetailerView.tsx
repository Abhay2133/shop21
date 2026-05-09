import React, { useState } from 'react';
import { Package, TrendingUp, DollarSign, Plus, Edit2, Trash2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { User, Product, Order } from '../types';

interface RetailerViewProps {
  user: User;
  onLogout: () => void;
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  orders: Order[];
}

export default function RetailerView({ user, onLogout, products, setProducts, orders }: RetailerViewProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'add'>('dashboard');
  
  const myProducts = products.filter(p => p.retailerId === user.id);
  const myProductIds = myProducts.map(p => p.id);
  
  // Calculate analytics
  const relevantOrders = orders.filter(o => o.items.some(item => myProductIds.includes(item.product.id)));
  
  const totalRevenue = relevantOrders.reduce((sum, order) => {
    const myItems = order.items.filter(item => myProductIds.includes(item.product.id));
    return sum + myItems.reduce((subSum, item) => subSum + (item.product.price * item.quantity), 0);
  }, 0);

  const totalSales = relevantOrders.reduce((sum, order) => {
    const myItems = order.items.filter(item => myProductIds.includes(item.product.id));
    return sum + myItems.reduce((subSum, item) => subSum + item.quantity, 0);
  }, 0);

  const lowStockCount = myProducts.filter(p => p.initialStock <= 5).length;

  // Mock chart data based on relevant orders or dummy if empty
  const chartData = relevantOrders.length > 0 ? relevantOrders.map((o, i) => ({
    name: `Day ${i+1}`,
    sales: o.items.filter(item => myProductIds.includes(item.product.id)).reduce((s, i) => s + i.quantity * i.product.price, 0)
  })) : [
    { name: 'Mon', sales: 400 },
    { name: 'Tue', sales: 300 },
    { name: 'Wed', sales: 550 },
    { name: 'Thu', sales: 420 },
    { name: 'Fri', sales: 800 },
    { name: 'Sat', sales: 650 },
    { name: 'Sun', sales: 900 },
  ];

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/products/${id}`, { method: 'DELETE' });
      setProducts(prev => prev.filter(p => p.id !== id));
    } catch(e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="bg-black text-white p-1.5 rounded-lg">
                <TrendingUp size={20} className="fill-current" />
              </div>
              <span className="font-display font-bold text-xl tracking-tight">Retailer Portal</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-gray-700">Hey, {user.name}</span>
              <button onClick={onLogout} className="text-sm text-gray-500 hover:text-black">Logout</button>
            </div>
          </div>
        </div>
      </header>
      
      <div className="flex flex-1 max-w-7xl mx-auto w-full px-4 py-8 gap-8">
        {/* Sidebar */}
        <aside className="w-64 flex-shrink-0">
          <nav className="space-y-1">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'dashboard' ? 'bg-black text-white' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              <TrendingUp size={18} /> Dashboard Analytics
            </button>
            <button 
              onClick={() => setActiveTab('products')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'products' ? 'bg-black text-white' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              <Package size={18} /> Inventory List
            </button>
            <button 
              onClick={() => setActiveTab('add')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'add' ? 'bg-black text-white' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              <Plus size={18} /> Add Product
            </button>
          </nav>
        </aside>

        {/* Content */}
        <main className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          {activeTab === 'dashboard' && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Overview</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-blue-100 text-blue-600 rounded-xl"><DollarSign size={24} /></div>
                    <div>
                      <p className="text-sm text-gray-500 font-medium">Total Revenue</p>
                      <p className="text-2xl font-bold">${totalRevenue.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
                <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-green-100 text-green-600 rounded-xl"><Package size={24} /></div>
                    <div>
                      <p className="text-sm text-gray-500 font-medium">Units Sold</p>
                      <p className="text-2xl font-bold">{totalSales}</p>
                    </div>
                  </div>
                </div>
                <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-red-100 text-red-600 rounded-xl"><TrendingUp size={24} /></div>
                    <div>
                      <p className="text-sm text-gray-500 font-medium">Low Stock Alerts</p>
                      <p className="text-2xl font-bold">{lowStockCount}</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <h3 className="text-lg font-bold mb-4">Sales Trends (Last 7 Days)</h3>
              <div className="h-80 w-full mb-8">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} dx={-10} />
                    <Tooltip cursor={{stroke: '#E5E7EB', strokeWidth: 2}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)'}} />
                    <Line type="monotone" dataKey="sales" stroke="#000000" strokeWidth={3} dot={{r: 4, fill: '#000000', strokeWidth: 2, stroke: '#FFFFFF'}} activeDot={{r: 6}} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Your Inventory</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="pb-3 text-sm font-semibold text-gray-500">Product</th>
                      <th className="pb-3 text-sm font-semibold text-gray-500">Price</th>
                      <th className="pb-3 text-sm font-semibold text-gray-500">Stock</th>
                      <th className="pb-3 text-sm font-semibold text-gray-500 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myProducts.length === 0 ? (
                      <tr><td colSpan={4} className="py-8 text-center text-gray-500">No products found. Add some!</td></tr>
                    ) : myProducts.map(product => (
                      <tr key={product.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <img src={product.image} className="w-10 h-10 rounded-md object-cover" alt="" />
                            <div>
                              <p className="font-medium">{product.name}</p>
                              <p className="text-xs text-gray-500">{product.category}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 font-medium">${product.price.toFixed(2)}</td>
                        <td className="py-4">
                          <span className={`px-2 py-1 text-xs rounded-full font-medium ${product.initialStock > 5 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {product.initialStock} in stock
                          </span>
                        </td>
                        <td className="py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors rounded-lg hover:bg-blue-50"><Edit2 size={16} /></button>
                            <button onClick={() => handleDelete(product.id)} className="p-2 text-gray-400 hover:text-red-600 transition-colors rounded-lg hover:bg-red-50"><Trash2 size={16} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'add' && (
            <AddProductForm 
              retailerId={user.id} 
              onAdd={(prod) => {
                setProducts(prev => [prod, ...prev]);
                setActiveTab('products');
              }} 
            />
          )}
        </main>
      </div>
    </div>
  );
}

function AddProductForm({ retailerId, onAdd }: { retailerId: string, onAdd: (p: Product) => void }) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [category, setCategory] = useState('');
  const [desc, setDesc] = useState('');
  const [images, setImages] = useState<string[]>(['']);

  const handleAddImage = () => setImages([...images, '']);
  const handleImageChange = (index: number, val: string) => {
    const newImages = [...images];
    newImages[index] = val;
    setImages(newImages);
  };
  const handleRemoveImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    setImages(newImages.length > 0 ? newImages : ['']);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validImages = images.filter(img => img.trim() !== '');
    const mainImage = validImages[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=800';
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          retailerId,
          name,
          price: parseFloat(price),
          initialStock: parseInt(stock),
          category,
          description: desc,
          image: mainImage,
          images: validImages.length > 0 ? validImages : [mainImage],
        })
      });
      const prod = await res.json();
      onAdd({ ...prod, initialStock: prod.currentStock });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Publish New Product</h2>
      <form onSubmit={handleSubmit} className="max-w-xl space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
          <input required value={name} onChange={e=>setName(e.target.value)} type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black outline-none" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
            <input required value={price} onChange={e=>setPrice(e.target.value)} type="number" step="0.01" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stock Quantity</label>
            <input required value={stock} onChange={e=>setStock(e.target.value)} type="number" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black outline-none" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <input required value={category} onChange={e=>setCategory(e.target.value)} type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black outline-none" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Image URLs</label>
          {images.map((img, index) => (
            <div key={index} className="flex gap-2 mb-2">
              <input value={img} onChange={e=>handleImageChange(index, e.target.value)} type="url" placeholder="Optional" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black outline-none" />
              {images.length > 1 && (
                <button type="button" onClick={() => handleRemoveImage(index)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg border border-red-200">
                  <Trash2 size={20} />
                </button>
              )}
            </div>
          ))}
          <button type="button" onClick={handleAddImage} className="mt-2 flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700">
            <Plus size={16} /> Add Another Image
          </button>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea required value={desc} onChange={e=>setDesc(e.target.value)} rows={4} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black outline-none resize-none"></textarea>
        </div>
        <button type="submit" className="px-6 py-3 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors">Publish Product</button>
      </form>
    </div>
  );
}