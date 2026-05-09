import React, { useState, useMemo, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingCart, Search, Menu, X, Plus, Minus, Trash2, ShoppingBag, ShieldCheck, Zap, Star, History, User as UserIcon, ArrowLeft, Loader2 } from 'lucide-react';
import { User, Product, CartItem, Review, Order } from '../types';
import Auth from './Auth';

interface ConsumerViewProps {
  user: User | null;
  onLogout: () => void;
  onRequestAuth: () => void;
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
}

export default function ConsumerView({ user, onLogout, onRequestAuth, products, setProducts, orders, setOrders }: ConsumerViewProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState('');
  const [reviewingProduct, setReviewingProduct] = useState<Product | null>(null);
  const [selectedImageView, setSelectedImageView] = useState<string | null>(null);

  const location = useLocation();
  const navigate = useNavigate();

  const isHistory = location.pathname === '/history';
  const productIdMatch = location.pathname.match(/^\/product\/(.+)$/);
  const selectedProduct = productIdMatch ? products.find(p => p.id === productIdMatch[1]) || null : null;
  const categoryMatch = location.pathname.match(/^\/category\/(.+)$/);
  const selectedCategory = categoryMatch ? decodeURIComponent(categoryMatch[1]) : null;

  useEffect(() => {
    if (selectedProduct) {
      setSelectedImageView(selectedProduct.image);
    } else {
      setSelectedImageView(null);
    }
  }, [selectedProduct?.id]);

  const activeTab = isHistory ? 'history' : 'shop';

  const setSelectedProduct = (product: Product | null) => {
    navigate(product ? `/product/${product.id}` : '/');
  };

  const setSelectedCategory = (cat: string | null) => {
    navigate(cat ? `/category/${encodeURIComponent(cat)}` : '/');
  };

  const setActiveTab = (tab: 'shop' | 'history') => {
    navigate(tab === 'history' ? '/history' : '/');
  };

  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    setIsSearching(true);
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
      setIsSearching(false);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Derived state for inventory availability
  const getAvailableStock = (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (!product) return 0;
    const countInCart = cart.find(item => item.product.id === productId)?.quantity || 0;
    return product.initialStock - countInCart;
  };

  const filteredProducts = useMemo(() => {
    let filtered = products;
    if (selectedCategory) {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }
    if (debouncedSearchQuery) {
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) || 
        p.description.toLowerCase().includes(debouncedSearchQuery.toLowerCase())
      );
    }
    return filtered;
  }, [products, selectedCategory, debouncedSearchQuery]);

  const categories = useMemo(() => {
    const cats = new Set(products.map(p => p.category));
    return Array.from(cats);
  }, [products]);

  const addToCart = (product: Product) => {
    if (getAvailableStock(product.id) <= 0) return;
    
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (productId: string, change: number) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.product.id === productId) {
          const newQty = item.quantity + change;
          if (newQty <= 0) return item;
          if (change > 0 && item.quantity >= item.product.initialStock) return item;
          return { ...item, quantity: newQty };
        }
        return item;
      }).filter(item => item.quantity > 0);
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const cartTotal = useMemo(() => {
    return cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  }, [cart]);

  const cartItemCount = useMemo(() => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  }, [cart]);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    
    if (!user) {
      onRequestAuth();
      return;
    }

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          total: cartTotal,
          items: cart.map(item => ({
            productId: item.product.id,
            quantity: item.quantity,
            price: item.product.price
          }))
        })
      });
      const order = await res.json();
      
      // Update actual inventory
      setProducts(prev => {
        const newProducts = [...prev];
        cart.forEach(item => {
          const pIndex = newProducts.findIndex(p => p.id === item.product.id);
          if (pIndex >= 0) {
            newProducts[pIndex] = { ...newProducts[pIndex], initialStock: newProducts[pIndex].initialStock - item.quantity };
          }
        });
        return newProducts;
      });

      // format order
      const formattedOrder = {
        ...order,
        date: order.createdAt,
        retailerIds: order.items.map((i: any) => i.product.retailerId),
      };

      setOrders(prev => [formattedOrder, ...prev]);
      setCart([]);
      setIsCartOpen(false);
      setActiveTab('history');
    } catch (err) {
      console.error(err);
      alert('Checkout failed :(');
    }
  };

  const handleBuyNow = async (product: Product) => {
    if (getAvailableStock(product.id) <= 0) return;
    
    if (!user) {
      onRequestAuth();
      return;
    }

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          total: product.price,
          items: [{
            productId: product.id,
            quantity: 1,
            price: product.price
          }]
        })
      });
      const order = await res.json();
      
      // Update actual inventory
      setProducts(prev => {
        const newProducts = [...prev];
        const pIndex = newProducts.findIndex(p => p.id === product.id);
        if (pIndex >= 0) {
          newProducts[pIndex] = { ...newProducts[pIndex], initialStock: newProducts[pIndex].initialStock - 1 };
        }
        return newProducts;
      });

      // format order
      const formattedOrder = {
        ...order,
        date: order.createdAt,
        retailerIds: order.items.map((i: any) => i.product.retailerId),
      };

      setOrders(prev => [formattedOrder, ...prev]);
      setSelectedProduct(null);
      setActiveTab('history');
    } catch (err) {
      console.error(err);
      alert('Checkout failed :(');
    }
  };

  const submitReview = async (e: React.FormEvent, productId: string) => {
    e.preventDefault();
    if (!user || !newReviewComment.trim()) return;

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          authorId: user.id,
          rating: newReviewRating,
          comment: newReviewComment
        })
      });
      const newReviewRaw = await res.json();
      
      const newReview: Review = {
        id: newReviewRaw.id,
        author: newReviewRaw.author?.name || user.name,
        rating: newReviewRating,
        comment: newReviewComment,
        date: newReviewRaw.createdAt || new Date().toISOString(),
      };

      setProducts(prev => prev.map(p => {
        if (p.id === productId) {
          return { ...p, reviews: [...p.reviews, newReview] };
        }
        return p;
      }));
      
      setReviewingProduct(null);
      setNewReviewComment('');
      setNewReviewRating(5);
    } catch (e) {
      console.error(e);
      alert('Failed to submit review');
    }
  };

  const getAverageRating = (reviews: Review[]) => {
    if (!reviews || reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return Number((sum / reviews.length).toFixed(1));
  };

  const RatingDisplay = ({ rating, count }: { rating: number, count?: number }) => (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center text-amber-500">
        <Star size={16} fill="currentColor" />
        <span className="font-semibold text-sm ml-1">{rating > 0 ? rating.toFixed(1) : 'New'}</span>
      </div>
      {count !== undefined && (
        <span className="text-gray-500 text-xs font-medium">({count})</span>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900">
      {/* Navigation */}
      <header className="sticky top-0 z-40 w-full bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-6">
              <Link to="/" className="flex items-center gap-2" onClick={() => { setActiveTab('shop'); setSelectedCategory(null); }}>
                <div className="bg-black text-white p-1.5 rounded-lg">
                  <Zap size={20} className="fill-current" />
                </div>
                <span className="font-display font-bold text-xl tracking-tight hidden sm:block">SHOP 21</span>
              </Link>

              <nav className="hidden md:flex items-center gap-4 border-l border-gray-200 pl-6">
                <button 
                  onClick={() => setActiveTab('shop')} 
                  className={`text-sm font-medium transition-colors ${activeTab === 'shop' ? 'text-black' : 'text-gray-500 hover:text-black'}`}
                >
                  Shop
                </button>
                {user && (
                  <button 
                    onClick={() => setActiveTab('history')} 
                    className={`text-sm font-medium transition-colors ${activeTab === 'history' ? 'text-black' : 'text-gray-500 hover:text-black'}`}
                  >
                    Orders
                  </button>
                )}
              </nav>
            </div>
            
            {activeTab === 'shop' && (
              <div className="hidden sm:flex flex-1 max-w-lg px-8">
                <div className="relative w-full">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search products..."
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-full leading-5 bg-gray-50 placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-black focus:border-black sm:text-sm transition-colors"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="flex items-center gap-3">
              {user ? (
                <>
                  <div className="hidden md:flex items-center gap-3 mr-4">
                    <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                      <UserIcon size={16} className="text-gray-600" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold leading-tight">{user.name}</span>
                      <button onClick={onLogout} className="text-[10px] text-gray-500 hover:text-red-500 text-left transition-colors">Logout</button>
                    </div>
                  </div>
                  <button className="md:hidden p-2 text-gray-600" onClick={onLogout}>
                     <UserIcon size={20} />
                  </button>
                </>
              ) : (
                <button 
                  onClick={onRequestAuth} 
                  className="hidden md:block mr-2 px-4 py-2 text-sm font-medium text-black bg-white border border-gray-300 rounded-full hover:bg-gray-50 transition-colors"
                >
                  Log in
                </button>
              )}

              <button 
                className="relative p-2 text-gray-600 hover:text-black transition-colors rounded-full hover:bg-gray-100"
                onClick={() => setIsCartOpen(true)}
              >
                <ShoppingBag size={24} />
                {cartItemCount > 0 && (
                  <motion.span 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-blue-600 rounded-full"
                  >
                    {cartItemCount}
                  </motion.span>
                )}
              </button>
            </div>
          </div>
        </div>
        {/* Mobile Search */}
        {activeTab === 'shop' && (
          <div className="sm:hidden px-4 pb-3">
            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search products..."
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex flex-col">
        {selectedProduct ? (
          <div className="max-w-5xl mx-auto w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
            <button 
              onClick={() => setSelectedProduct(null)}
              className="mb-6 flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-full hover:bg-gray-50 hover:text-black transition-all shadow-sm w-fit active:scale-95"
            >
              <ArrowLeft size={16} />
              Back to shop
            </button>
            <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden flex flex-col md:flex-row">
              {/* Product Image Side */}
              <div className="w-full md:w-1/2 bg-gray-50 relative border-b md:border-b-0 md:border-r border-gray-100 flex-shrink-0 flex flex-col p-8 sm:p-12">
                <div className="flex-1 flex items-center justify-center">
                  <img 
                    src={selectedImageView || selectedProduct.image} 
                    alt={selectedProduct.name} 
                    className="w-full max-w-sm aspect-square object-contain mx-auto drop-shadow-md rounded-xl mix-blend-multiply"
                  />
                </div>
                {selectedProduct.images && selectedProduct.images.length > 1 && (
                  <div className="flex gap-4 overflow-x-auto mt-6 pb-2 custom-scrollbar">
                    {selectedProduct.images.map((img, i) => (
                      <button
                        key={i}
                        onClick={() => setSelectedImageView(img)}
                        className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                          selectedImageView === img ? 'border-black' : 'border-transparent hover:border-gray-300'
                        }`}
                      >
                        <img src={img} alt="" className="w-full h-full object-cover mix-blend-multiply bg-white" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Product Info Side */}
              <div className="w-full md:w-1/2 flex flex-col">
                <div className="p-8 sm:p-10 border-b border-gray-100">
                  <div className="text-sm text-blue-600 font-semibold uppercase tracking-wider mb-2">{selectedProduct.category}</div>
                  <h2 className="font-display font-bold text-3xl sm:text-4xl leading-tight mb-4">{selectedProduct.name}</h2>
                  <div className="flex items-center gap-4 mb-6">
                    <span className="font-display font-bold text-3xl">${selectedProduct.price.toFixed(2)}</span>
                    <div className="h-6 w-px bg-gray-200"></div>
                    <RatingDisplay rating={getAverageRating(selectedProduct.reviews)} count={selectedProduct.reviews.length} />
                  </div>
                  <p className="text-gray-600 leading-relaxed mb-8 text-base">{selectedProduct.description}</p>
                  
                  <div className="flex flex-col sm:flex-row gap-3 mt-auto">
                    <button
                      onClick={() => addToCart(selectedProduct)}
                      disabled={getAvailableStock(selectedProduct.id) === 0}
                      className={`flex-1 py-2 px-4 rounded-md text-sm font-medium flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${
                        getAvailableStock(selectedProduct.id) === 0
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-black'
                      }`}
                    >
                      <ShoppingCart size={16} />
                      {getAvailableStock(selectedProduct.id) === 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                    <button
                      onClick={() => handleBuyNow(selectedProduct)}
                      disabled={getAvailableStock(selectedProduct.id) === 0}
                      className={`flex-1 py-2 px-4 rounded-md text-sm font-medium flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${
                        getAvailableStock(selectedProduct.id) === 0
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed hidden'
                          : 'bg-black text-white hover:bg-gray-800'
                      }`}
                    >
                      {getAvailableStock(selectedProduct.id) === 0 ? 'Out of Stock' : 'Buy Now'}
                    </button>
                  </div>
                  {getAvailableStock(selectedProduct.id) > 0 && (
                    <p className="text-sm text-gray-500 mt-3 text-center sm:text-left">Only {getAvailableStock(selectedProduct.id)} left in stock</p>
                  )}
                </div>

                {/* Reviews Section */}
                <div className="p-8 sm:p-10 bg-gray-50 flex-1">
                  <h3 className="font-semibold text-lg mb-6 flex items-center gap-2">
                    Customer Reviews
                    <span className="bg-gray-200 text-gray-700 text-xs px-2 py-0.5 rounded-full">{selectedProduct.reviews.length}</span>
                  </h3>

                  {selectedProduct.reviews.length === 0 ? (
                    <div className="text-center py-6 border border-dashed border-gray-300 rounded-xl">
                      <p className="text-gray-500 text-sm">No reviews yet. Be the first!</p>
                    </div>
                  ) : (
                    <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 pb-4 pt-1 px-1 -ml-1 custom-scrollbar">
                      {selectedProduct.reviews.map(review => (
                        <div key={review.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-sm">{review.author}</span>
                            <div className="flex text-amber-500">
                              {[...Array(5)].map((_, i) => (
                                <Star key={i} size={12} fill={i < review.rating ? "currentColor" : "none"} className={i < review.rating ? "" : "text-gray-300"} />
                              ))}
                            </div>
                          </div>
                          <p className="text-gray-600 text-sm">{review.comment}</p>
                          <p className="text-xs text-gray-400 mt-2">{new Date(review.date).toLocaleDateString()}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : activeTab === 'shop' ? (
          <>
            <div className="flex flex-col md:flex-row gap-8">
              {/* Sidebar / Filters */}
              <aside className="w-full md:w-64 flex-shrink-0">
                <div className="sticky top-24 sticky-top">
                  <h3 className="font-semibold text-lg mb-4">Categories</h3>
                  <ul className="space-y-2">
                    <li>
                      <button
                        className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                          selectedCategory === null ? 'bg-black text-white font-medium' : 'text-gray-600 hover:bg-gray-100'
                        }`}
                        onClick={() => setSelectedCategory(null)}
                      >
                        All Products
                      </button>
                    </li>
                    {categories.map(category => (
                      <li key={category}>
                        <button
                          className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                            selectedCategory === category ? 'bg-black text-white font-medium' : 'text-gray-600 hover:bg-gray-100'
                          }`}
                          onClick={() => setSelectedCategory(category)}
                        >
                          {category}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </aside>

              {/* Product Grid */}
              <div className="flex-1">
                <h2 className="font-display font-bold text-2xl mb-6">
                  {selectedCategory ? `${selectedCategory}` : 'All Products'}
                  <span className="text-gray-500 text-base font-normal ml-2">({filteredProducts.length})</span>
                </h2>
                
                {filteredProducts.length === 0 ? (
                  <div className="text-center py-20">
                    <h3 className="text-xl font-medium text-gray-500">No products found.</h3>
                    <p className="text-gray-400 mt-2">Try adjusting your filters or search query.</p>
                    <button 
                      onClick={() => { setSearchQuery(''); setSelectedCategory(null); }}
                      className="mt-4 text-blue-600 hover:underline"
                    >
                      Clear all filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredProducts.map(product => {
                      const stock = getAvailableStock(product.id);
                      const isOutOfStock = stock === 0;
                      const isLowStock = stock > 0 && stock <= 3;

                      return (
                        <motion.div 
                          key={product.id}
                          layout
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3 }}
                          className="group flex flex-col bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-xl hover:border-gray-300 transition-all duration-300 cursor-pointer"
                          onClick={() => setSelectedProduct(product)}
                        >
                          <div className="relative aspect-square overflow-hidden bg-gray-100">
                            <img 
                              src={product.image} 
                              alt={product.name} 
                              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                              loading="lazy"
                            />
                            {isOutOfStock && (
                              <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center">
                                <span className="px-4 py-2 bg-black text-white font-bold tracking-widest text-sm uppercase rounded">Out of Stock</span>
                              </div>
                            )}
                            {!isOutOfStock && isLowStock && (
                              <div className="absolute top-3 left-3 bg-red-100 text-red-800 text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm border border-red-200">
                                <span className="relative flex h-2 w-2">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                                </span>
                                Only {stock} left!
                              </div>
                            )}
                          </div>
                          <div className="p-5 flex flex-col flex-1">
                            <div className="text-xs text-blue-600 font-semibold uppercase tracking-wider mb-1">{product.category}</div>
                            <div className="flex justify-between items-start mb-2">
                              <h3 className="font-semibold text-lg leading-tight group-hover:text-blue-600 transition-colors line-clamp-1 flex-1 pr-2">{product.name}</h3>
                              <RatingDisplay rating={getAverageRating(product.reviews)} count={product.reviews.length} />
                            </div>
                            <p className="text-gray-500 text-sm mb-4 line-clamp-2 flex-1">{product.description}</p>
                            <div className="flex items-center justify-between mt-auto">
                              <span className="font-display font-bold text-xl">${product.price.toFixed(2)}</span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  addToCart(product);
                                }}
                                disabled={isOutOfStock}
                                className={`px-4 py-2 rounded-full font-medium text-sm transition-all flex items-center gap-2 ${
                                  isOutOfStock 
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                    : 'bg-black text-white hover:bg-gray-800 active:scale-95 shadow-md hover:shadow-lg'
                                }`}
                              >
                                <ShoppingCart size={16} />
                                Add
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <History className="text-gray-400" />
              Order History
            </h2>
            {orders.filter(o => o.userId === user.id).length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
                <ShoppingBag size={48} className="mx-auto text-gray-300 mb-4" />
                <h3 className="text-xl font-medium text-gray-500">No orders yet</h3>
                <p className="text-gray-400 mt-2">When you place orders, they will appear here.</p>
                <button 
                  onClick={() => setActiveTab('shop')}
                  className="mt-6 px-6 py-2 bg-black text-white rounded-full font-medium"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {orders.filter(o => o.userId === user.id).map(order => (
                  <div key={order.id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
                    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center sm:flex-row flex-col sm:gap-0 gap-4">
                      <div>
                        <p className="text-sm text-gray-500 font-medium">Order Placed</p>
                        <p className="font-semibold">{new Date(order.date).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 font-medium">Total</p>
                        <p className="font-semibold">${order.total.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 font-medium">Order ID</p>
                        <p className="font-mono text-sm">{order.id}</p>
                      </div>
                      <div>
                        <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-bold rounded-full uppercase tracking-wider">
                          {order.status}
                        </span>
                      </div>
                    </div>
                    <div className="px-6 py-4">
                      {order.items.map((item, i) => (
                        <div key={i} className="flex items-center gap-4 py-4 border-b border-gray-100 last:border-0 last:pb-0">
                          <img src={item.product.image} className="w-16 h-16 rounded-lg object-cover bg-gray-100" alt="" />
                          <div className="flex-1">
                            <h4 className="font-medium">{item.product.name}</h4>
                            <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                          </div>
                          <div className="font-medium flex items-center gap-4">
                            ${(item.product.price * item.quantity).toFixed(2)}
                            <button
                              onClick={() => {
                                setReviewingProduct(item.product);
                                setNewReviewRating(5);
                                setNewReviewComment('');
                              }}
                              className="text-sm text-blue-600 hover:underline font-medium"
                            >
                              Write Review
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Cart Drawer */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
              onClick={() => setIsCartOpen(false)}
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-2xl z-50 flex flex-col"
            >
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                <h2 className="text-xl font-display font-bold flex items-center gap-2">
                  <ShoppingBag size={20} />
                  Your Cart
                </h2>
                <button 
                  onClick={() => setIsCartOpen(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                {cart.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-gray-500">
                    <ShoppingCart size={48} className="mb-4 text-gray-300" />
                    <p className="text-lg font-medium">Your cart is empty</p>
                    <p className="text-sm mt-2 text-center text-gray-400 hidden sm:block">Looks like you haven't added any products to your cart yet.</p>
                    <button 
                      onClick={() => setIsCartOpen(false)}
                      className="mt-6 px-6 py-2 bg-black text-white rounded-full font-medium hover:bg-gray-800 transition-colors"
                    >
                      Continue Shopping
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <AnimatePresence>
                      {cart.map(item => (
                        <motion.div 
                          key={item.product.id}
                          layout
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95, x: 20 }}
                          className="flex gap-4 border-b border-gray-100 pb-6 last:border-0 last:pb-0"
                        >
                          <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-gray-100">
                            <img src={item.product.image} alt={item.product.name} className="h-full w-full object-cover" />
                          </div>
                          
                          <div className="flex flex-1 flex-col justify-between">
                            <div>
                              <div className="flex justify-between">
                                <h3 className="font-semibold text-gray-900 line-clamp-1 pr-4">{item.product.name}</h3>
                                <p className="font-medium text-gray-900">${(item.product.price * item.quantity).toFixed(2)}</p>
                              </div>
                              <p className="text-sm text-gray-500 mt-1">${item.product.price.toFixed(2)} each</p>
                            </div>
                            
                            <div className="flex items-center justify-between mt-2">
                              <div className="flex items-center border border-gray-200 rounded-full bg-white shadow-sm">
                                <button 
                                  onClick={() => updateQuantity(item.product.id, -1)}
                                  className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-black transition-colors"
                                  disabled={item.quantity <= 1}
                                >
                                  <Minus size={14} />
                                </button>
                                <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                                <button 
                                  onClick={() => updateQuantity(item.product.id, 1)}
                                  disabled={getAvailableStock(item.product.id) === 0}
                                  className={`w-8 h-8 flex items-center justify-center transition-colors ${
                                    getAvailableStock(item.product.id) === 0 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:text-black'
                                  }`}
                                >
                                  <Plus size={14} />
                                </button>
                              </div>
                              <button 
                                onClick={() => removeFromCart(item.product.id)}
                                className="text-red-500 hover:text-red-700 p-2 rounded-full hover:bg-red-50 transition-colors"
                                aria-label="Remove item"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                            {item.quantity === item.product.initialStock && (
                              <p className="text-xs text-amber-600 mt-2 font-medium">Max available stock reached</p>
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </div>

              {cart.length > 0 && (
                <div className="border-t border-gray-200 px-6 py-6 bg-gray-50">
                  <div className="flex justify-between text-base font-medium text-gray-900 mb-4">
                    <p>Subtotal</p>
                    <p className="font-display text-xl">${cartTotal.toFixed(2)}</p>
                  </div>
                  <p className="text-sm text-gray-500 mb-6 flex items-center gap-2">
                    <ShieldCheck size={16} className="text-green-600" />
                    Secure checkout. Shipping calculated next.
                  </p>
                  <button
                    className="w-full flex items-center justify-center rounded-full border border-transparent bg-blue-600 px-6 py-4 text-base font-medium text-white shadow-lg hover:bg-blue-700 hover:shadow-xl transition-all active:scale-[0.98]"
                    onClick={handleCheckout}
                  >
                    Proceed to Checkout
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>


      {/* Review Modal */}
      <AnimatePresence>
        {reviewingProduct && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setReviewingProduct(null)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed z-50 w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 inset-x-0 mx-auto top-[20vh]"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Review {reviewingProduct.name}</h3>
                <button onClick={() => setReviewingProduct(null)} className="p-2 text-gray-500 hover:bg-gray-100 rounded-full">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={(e) => submitReview(e, reviewingProduct.id)}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewReviewRating(star)}
                          className="text-amber-500 hover:scale-110 transition-transform focus:outline-none"
                        >
                          <Star size={24} fill={star <= newReviewRating ? "currentColor" : "none"} className={star <= newReviewRating ? "" : "text-gray-300"} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Review</label>
                    <textarea 
                      required
                      value={newReviewComment}
                      onChange={(e) => setNewReviewComment(e.target.value)}
                      rows={4}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-black focus:border-black outline-none transition-all resize-none"
                      placeholder="What did you think about this product?"
                    ></textarea>
                  </div>
                  <button 
                    type="submit"
                    className="w-full py-2.5 bg-gray-900 text-white rounded-lg font-medium hover:bg-black transition-colors"
                  >
                    Submit Review
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}