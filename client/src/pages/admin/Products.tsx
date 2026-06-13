import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productApi } from '../../api/product.api';
import { Product } from '../../types/catalog.types';
import ProductFormModal from '../../components/catalog/ProductFormModal';
import { formatPrice } from '../../utils/format';
import toast from 'react-hot-toast';

export default function AdminProducts() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  const [search, setSearch] = useState('');
  const [showInactive, setShowInactive] = useState(false);

  // Use a debounced search value in a real app, but for now passing directly
  const { data: products, isLoading } = useQuery({
    queryKey: ['products', showInactive, search],
    queryFn: () => productApi.list({ isActive: showInactive ? undefined : true, search: search || undefined }),
  });

  const toggleKdsMut = useMutation({
    mutationFn: productApi.toggleKdsVisible,
    onMutate: async ({ id, kdsVisible }) => {
      await queryClient.cancelQueries({ queryKey: ['products'] });
      const previous = queryClient.getQueryData<Product[]>(['products', showInactive, search]);
      queryClient.setQueryData<Product[]>(['products', showInactive, search], (old) => 
        old?.map(p => p.id === id ? { ...p, kdsVisible } : p)
      );
      return { previous };
    },
    onError: (err, newTodo, context) => {
      queryClient.setQueryData(['products', showInactive, search], context?.previous);
      toast.error('Failed to toggle KDS visibility');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    }
  });

  const deleteMut = useMutation({
    mutationFn: productApi.delete,
    onSuccess: () => {
      toast.success('Product deactivated');
      queryClient.invalidateQueries({ queryKey: ['products'] });
    }
  });

  const restoreMut = useMutation({
    mutationFn: productApi.restore,
    onSuccess: () => {
      toast.success('Product restored');
      queryClient.invalidateQueries({ queryKey: ['products'] });
    }
  });

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Products Catalog</h1>
        <button onClick={() => { setEditingProduct(null); setIsModalOpen(true); }} className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700">
          + Add Product
        </button>
      </div>

      <div className="bg-white rounded-lg shadow mb-6 p-4 flex gap-4 items-center justify-between">
        <div className="flex-1 max-w-md">
          <input 
            type="text" 
            placeholder="Search products..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border rounded px-3 py-2"
          />
        </div>
        <div className="flex items-center gap-2">
          <input 
            type="checkbox" 
            id="showInactive" 
            checked={showInactive} 
            onChange={(e) => setShowInactive(e.target.checked)} 
            className="rounded text-blue-600"
          />
          <label htmlFor="showInactive" className="text-sm text-gray-700">Show Inactive (Deleted)</label>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tax / UOM</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">KDS Visible</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {isLoading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-3/4"></div></td>
                  <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-1/2"></div></td>
                  <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-1/4"></div></td>
                  <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-1/4"></div></td>
                  <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-8 mx-auto"></div></td>
                  <td className="px-6 py-4"></td>
                </tr>
              ))
            ) : products?.length === 0 ? (
              <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500">No products found.</td></tr>
            ) : (
              products?.map((p) => (
                <tr key={p.id} className={!p.isActive ? 'bg-gray-50 opacity-75' : ''}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-gray-900">{p.name}</div>
                    {!p.isActive && <span className="text-xs text-red-500 font-semibold uppercase">Inactive</span>}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border shadow-sm" style={{ backgroundColor: p.category?.colorHex || '#eee' }}>
                      {p.category?.name || 'Unknown'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                    {formatPrice(p.price)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {Number(p.taxRate)}% / {p.uom}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <input 
                      type="checkbox" 
                      className="h-5 w-5 rounded text-blue-600 cursor-pointer"
                      checked={p.kdsVisible} 
                      onChange={(e) => toggleKdsMut.mutate({ id: p.id, kdsVisible: e.target.checked })}
                      disabled={!p.isActive}
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
                    {p.isActive ? (
                      <>
                        <button onClick={() => { setEditingProduct(p); setIsModalOpen(true); }} className="text-blue-600 hover:text-blue-900">Edit</button>
                        <button onClick={() => {
                          if (window.confirm('Soft delete this product? It will be hidden from the POS.')) deleteMut.mutate(p.id);
                        }} className="text-red-600 hover:text-red-900">Delete</button>
                      </>
                    ) : (
                      <button onClick={() => restoreMut.mutate(p.id)} className="text-green-600 hover:text-green-900 font-bold">Restore</button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ProductFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} productToEdit={editingProduct} />
    </div>
  );
}
