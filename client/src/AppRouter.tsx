import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './contexts/AuthContext';

import LoginPage from './pages/LoginPage';
import KDSPage from './pages/kds/KDSPage';
import AdminDashboard from './pages/admin/Dashboard';
import AdminCategories from './pages/admin/Categories';
import AdminProducts from './pages/admin/Products';
import AdminTables from './pages/admin/Tables';
import AdminPaymentMethods from './pages/admin/PaymentMethodsPage';
import AdminCoupons from './pages/admin/Coupons';
import AdminEmployees from './pages/admin/Employees';
import AdminReports from './pages/admin/ReportsPage';
import PosTables from './pages/pos/Tables';
import PosOrder from './pages/pos/Order';
import PosOrders from './pages/pos/OrdersListPage';
import PosSession from './pages/pos/Session';
import SessionPage from './pages/pos/SessionPage';
import ProtectedRoute from './components/auth/ProtectedRoute';

const RootRedirect = () => {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return user.role === 'ADMIN' ? <Navigate to="/admin" replace /> : <Navigate to="/pos/tables" replace />;
};

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/kds" element={<KDSPage />} />
        
        {/* ADMIN ROUTES */}
        <Route path="/admin" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/categories" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminCategories /></ProtectedRoute>} />
        <Route path="/admin/products" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminProducts /></ProtectedRoute>} />
        <Route path="/admin/tables" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminTables /></ProtectedRoute>} />
        <Route path="/admin/payment-methods" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminPaymentMethods /></ProtectedRoute>} />
        <Route path="/admin/coupons" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminCoupons /></ProtectedRoute>} />
        <Route path="/admin/employees" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminEmployees /></ProtectedRoute>} />
        <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminReports /></ProtectedRoute>} />

        {/* POS ROUTES */}
        <Route path="/pos/tables" element={<ProtectedRoute allowedRoles={['ADMIN', 'EMPLOYEE']}><PosTables /></ProtectedRoute>} />
        <Route path="/pos/order/:tableId" element={<ProtectedRoute allowedRoles={['ADMIN', 'EMPLOYEE']}><PosOrder /></ProtectedRoute>} />
        <Route path="/pos/orders" element={<ProtectedRoute allowedRoles={['ADMIN', 'EMPLOYEE']}><PosOrders /></ProtectedRoute>} />
        <Route path="/pos/session" element={<ProtectedRoute allowedRoles={['ADMIN', 'EMPLOYEE']}><SessionPage /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}
