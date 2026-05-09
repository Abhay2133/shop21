import React, { useState } from 'react';
import { User, Role } from '../types';
import { Zap, X, ArrowLeft } from 'lucide-react';

interface AuthProps {
  onLogin: (user: User) => void;
  onCancel?: () => void;
  isModal?: boolean;
}

export default function Auth({ onLogin, onCancel, isModal = false }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<Role>('consumer');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!email || !password || (!isLogin && !name)) return;
    
    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const body = isLogin 
        ? { email, password }
        : { email, password, name, role };
        
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Authentication failed');
        return;
      }
      
      onLogin(data);
    } catch (err) {
      console.error(err);
      setErrorMsg('An error occurred during authentication.');
    }
  };

  const containerClasses = isModal 
    ? "bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col"
    : "min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans";

  const wrapperClasses = isModal ? "p-6 sm:p-8 relative" : "sm:mx-auto sm:w-full sm:max-w-md mt-8";

  return (
    <div className={containerClasses}>
      {isModal && onCancel && (
        <button onClick={onCancel} className="absolute top-4 right-4 p-2 text-gray-400 hover:text-black transition-colors rounded-full z-10">
          <X size={20} />
        </button>
      )}

      {/* When not modal and onCancel is provided, show a 'Back to shop' link */}
      {!isModal && onCancel && (
        <div className="absolute top-4 left-4 sm:top-8 sm:left-8">
          <button 
            onClick={onCancel}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-full hover:bg-gray-50 hover:text-black transition-all shadow-sm active:scale-95"
          >
            <ArrowLeft size={16} />
            Back to shop
          </button>
        </div>
      )}
      
      <div className={isModal ? "pt-2" : "sm:mx-auto sm:w-full sm:max-w-md"}>
        <div className="flex justify-center">
          <div className="bg-black text-white p-2 rounded-xl">
            <Zap size={32} className="fill-current" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-display font-bold text-gray-900">
          {isLogin ? 'Sign in to your account' : 'Create a new account'}
        </h2>
      </div>

      <div className={wrapperClasses}>
        <div className={isModal ? "" : "bg-white py-8 px-4 shadow-xl sm:rounded-2xl sm:px-10 border border-gray-100"}>
          <div className="flex bg-gray-100 p-1 rounded-lg mb-6">
            <button
              type="button"
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${role === 'consumer' ? 'bg-white shadow-sm text-black' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => {
                setRole('consumer');
                setErrorMsg(null);
              }}
            >
              Consumer
            </button>
            <button
              type="button"
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${role === 'retailer' ? 'bg-white shadow-sm text-black' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => {
                setRole('retailer');
                setErrorMsg(null);
              }}
            >
              Retailer
            </button>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            {errorMsg && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600 flex flex-col gap-1">
                <span className="font-semibold">{errorMsg}</span>
                {errorMsg.toLowerCase().includes('already exists') && (
                  <span>Please try logging in instead.</span>
                )}
              </div>
            )}
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black outline-none transition-all"
                  placeholder="John Doe"
                />
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black outline-none transition-all"
                placeholder={role === 'retailer' ? 'retailer@example.com' : 'you@example.com'}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black outline-none transition-all"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-black text-white rounded-lg font-medium hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black transition-all active:scale-[0.98]"
            >
              {isLogin ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm">
            <span className="text-gray-500">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
            </span>
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="font-medium text-blue-600 hover:text-blue-500"
            >
              {isLogin ? 'Sign up' : 'Sign in'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}