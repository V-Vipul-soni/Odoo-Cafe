import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './contexts/AuthContext';

import LoginPage from './pages/LoginPage';
import AdminLayout from './components/admin/AdminLayout';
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
        <Route path="/admin" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminLayout /></ProtectedRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="tables" element={<AdminTables />} />
          <Route path="payment-methods" element={<AdminPaymentMethods />} />
          <Route path="coupons" element={<AdminCoupons />} />
          <Route path="employees" element={<AdminEmployees />} />
          <Route path="reports" element={<AdminReports />} />
        </Route>

        {/* POS ROUTES */}
        <Route path="/pos/tables" element={<ProtectedRoute allowedRoles={['ADMIN', 'EMPLOYEE']}><PosTables /></ProtectedRoute>} />
        <Route path="/pos/order/:tableId" element={<ProtectedRoute allowedRoles={['ADMIN', 'EMPLOYEE']}><PosOrder /></ProtectedRoute>} />
        <Route path="/pos/orders" element={<ProtectedRoute allowedRoles={['ADMIN', 'EMPLOYEE']}><PosOrders /></ProtectedRoute>} />
        <Route path="/pos/session" element={<ProtectedRoute allowedRoles={['ADMIN', 'EMPLOYEE']}><SessionPage /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}
