import React, { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import LoginForm from '../components/auth/LoginForm';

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
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  return (
    <div className="flex h-screen flex-col items-center justify-center bg-gray-50">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-gray-900">Cafe POS</h1>
        <p className="text-gray-500 mt-2">Sign in to your account</p>
      </div>
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md flex justify-center">
        <LoginForm />
      </div>
    </div>
  );
}
