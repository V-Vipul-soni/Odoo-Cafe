import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';

import Login from './pages/Login';
import Kds from './pages/Kds';
import AdminDashboard from './pages/admin/Dashboard';
import AdminCategories from './pages/admin/Categories';
import AdminProducts from './pages/admin/Products';
import AdminTables from './pages/admin/Tables';
import AdminPaymentMethods from './pages/admin/PaymentMethods';
import AdminCoupons from './pages/admin/Coupons';
import AdminEmployees from './pages/admin/Employees';
import AdminReports from './pages/admin/Reports';
import PosTables from './pages/pos/Tables';
import PosOrder from './pages/pos/Order';
import PosOrders from './pages/pos/Orders';
import PosSession from './pages/pos/Session';

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: string[] }) => {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (allowedRoles && user && !allowedRoles.includes(user.role)) return <Navigate to="/login" />;
  return <>{children}</>;
};

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/kds" element={<Kds />} />
        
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
        <Route path="/pos/session" element={<ProtectedRoute allowedRoles={['ADMIN', 'EMPLOYEE']}><PosSession /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}
