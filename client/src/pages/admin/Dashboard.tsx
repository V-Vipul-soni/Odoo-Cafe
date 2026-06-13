import React from 'react';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const links = [
    { name: 'Reports & Analytics', path: '/admin/reports', color: 'bg-indigo-600' },
    { name: 'Categories', path: '/admin/categories', color: 'bg-blue-600' },
    { name: 'Products', path: '/admin/products', color: 'bg-emerald-600' },
    { name: 'Tables', path: '/admin/tables', color: 'bg-amber-600' },
    { name: 'Payment Methods', path: '/admin/payment-methods', color: 'bg-purple-600' },
    { name: 'Coupons', path: '/admin/coupons', color: 'bg-pink-600' },
    { name: 'Employees', path: '/admin/employees', color: 'bg-slate-600' },
  ];

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-black text-slate-800 mb-8">Admin Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {links.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={`${link.color} text-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all hover:-translate-y-1`}
          >
            <h2 className="text-xl font-bold">{link.name}</h2>
            <p className="text-white/80 mt-2 text-sm font-medium">Manage {link.name.toLowerCase()}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
