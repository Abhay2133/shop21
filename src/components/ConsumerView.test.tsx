import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import ConsumerView from './ConsumerView';
import { Product } from '../types';

const mockProduct: Product = {
  id: '1',
  name: 'Test Product',
  description: 'A test product',
  price: 100,
  initialStock: 10,
  category: 'Test',
  image: 'test.jpg',
  retailerId: 'r1',
  reviews: []
};

describe('ConsumerView Component', () => {
  it('calls onRequestAuth when unauthenticated user clicks Log in', () => {
    const onRequestAuth = vi.fn();
    render(
      <BrowserRouter>
        <ConsumerView 
          user={null} 
          onLogout={vi.fn()} 
          onRequestAuth={onRequestAuth} 
          products={[mockProduct]} 
          setProducts={vi.fn()} 
          orders={[]} 
          setOrders={vi.fn()} 
        />
      </BrowserRouter>
    );
    
    // Find the login button
    const loginButton = screen.getByRole('button', { name: 'Log in' });
    fireEvent.click(loginButton);
    
    expect(onRequestAuth).toHaveBeenCalledTimes(1);
  });

  it('calls onRequestAuth when unauthenticated user proceeds to checkout', () => {
    const onRequestAuth = vi.fn();
    render(
      <BrowserRouter>
        <ConsumerView 
          user={null} 
          onLogout={vi.fn()} 
          onRequestAuth={onRequestAuth} 
          products={[mockProduct]} 
          setProducts={vi.fn()} 
          orders={[]} 
          setOrders={vi.fn()} 
        />
      </BrowserRouter>
    );
    
    // Add item to cart
    const addButton = screen.getByRole('button', { name: /Add/i });
    fireEvent.click(addButton); // this also opens the cart
    
    // Find and click Checkout
    const checkoutButton = screen.getByRole('button', { name: 'Proceed to Checkout' });
    fireEvent.click(checkoutButton);
    
    expect(onRequestAuth).toHaveBeenCalledTimes(1);
  });
});
