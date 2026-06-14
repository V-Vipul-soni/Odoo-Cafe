import React, { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import LoginForm from '../components/auth/LoginForm';
import { Coffee } from 'lucide-react';

export default function LoginPage() {
  const { isAuthenticated, user, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/pos/tables');
      }
    }
  }, [isAuthenticated, user, navigate]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background-dark">
        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen relative overflow-hidden bg-background-light">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary-200/40 blur-3xl mix-blend-multiply pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[60%] rounded-full bg-accent/20 blur-3xl mix-blend-multiply pointer-events-none"></div>

      {/* Main Content */}
      <div className="flex flex-1 flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 z-10 animate-fadeIn">
        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
          <div className="mx-auto h-20 w-20 bg-primary-600 rounded-2xl flex items-center justify-center shadow-soft mb-6 transform hover:scale-105 transition-transform duration-300">
            <Coffee className="h-10 w-10 text-white" />
          </div>
          <h2 className="mt-2 text-center text-4xl font-display font-extrabold text-slate-900 tracking-tight">
            Odoo Cafe
          </h2>
          <p className="mt-2 text-center text-sm text-slate-500">
            Premium Point of Sale System
          </p>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md animate-slideInRight">
          <div className="glass-card py-10 px-6 sm:px-10">
            <LoginForm />
          </div>
        </div>
      </div>
    </div>
  );
}
