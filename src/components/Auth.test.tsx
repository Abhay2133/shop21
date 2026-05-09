import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Auth from './Auth';

describe('Auth Component', () => {
  it('displays validation error when registering an existing user natively', async () => {
    // Mock fetch to simulate "User already exists" error
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ error: 'User already exists' })
    });

    render(<Auth onLogin={vi.fn()} isModal={false} />);
    
    // Switch to sign up
    fireEvent.click(screen.getByText('Sign up'));
    
    // Fill form
    fireEvent.change(screen.getByPlaceholderText('John Doe'), { target: { value: 'Abhay' } });
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), { target: { value: 'abhay@formester.com' } });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'password123' } });
    
    // Submit
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    
    // Expect error message to be in the document
    await waitFor(() => {
        expect(screen.getByText('User already exists')).toBeInTheDocument();
        expect(screen.getByText('Please try logging in instead.')).toBeInTheDocument();
    });
  });
});
