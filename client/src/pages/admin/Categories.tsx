import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { categoryApi } from '../../api/category.api';
import { Category } from '../../types/catalog.types';
import CategoryFormModal from '../../components/catalog/CategoryFormModal';
import toast from 'react-hot-toast';

export default function AdminCategories() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const { data: categories, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: categoryApi.list,
  });

  // Optimistic UI mutation for delete
  const deleteMut = useMutation({
    mutationFn: categoryApi.delete,
    onMutate: async (deletedId) => {
      // Cancel ongoing fetches to prevent race conditions
      await queryClient.cancelQueries({ queryKey: ['categories'] });
      // Snapshot the previous value
      const previousCategories = queryClient.getQueryData<Category[]>(['categories']);
      // Optimistically update to the new value
      queryClient.setQueryData<Category[]>(['categories'], (old) => old?.filter(c => c.id !== deletedId));
      return { previousCategories };
    },
    onError: (err: any, newTodo, context) => {
      // Revert if error
      queryClient.setQueryData(['categories'], context?.previousCategories);
      toast.error(err.response?.data?.message || 'Failed to delete category');
    },
    onSettled: () => {
      // Always refetch after error or success to sync
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onSuccess: () => {
      toast.success('Category deleted');
    }
  });

  const handleDelete = (id: string, productCount: number = 0) => {
    if (productCount > 0) {
      toast.error('Cannot delete: Category contains products');
      return;
    }
    if (window.confirm('Are you sure you want to delete this category?')) {
      deleteMut.mutate(id);
    }
  };

  const openEdit = (category: Category) => {
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  const openCreate = () => {
    setEditingCategory(null);
    setIsModalOpen(true);
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Category Management</h1>
        <button onClick={openCreate} className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700">
          + Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {isLoading ? (
          [...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow p-4 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-200"></div>
                <div className="h-5 bg-gray-200 rounded w-1/2"></div>
              </div>
              <div className="mt-4 h-4 bg-gray-200 rounded w-1/3"></div>
            </div>
          ))
        ) : (
          categories?.map((cat) => (
            <div key={cat.id} className="bg-white rounded-lg shadow p-4 flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full border shadow-sm" style={{ backgroundColor: cat.colorHex }} />
                    <h3 className="font-semibold text-gray-800">{cat.name}</h3>
                  </div>
                </div>
                <p className="text-sm text-gray-500 mb-4">{cat._count?.products || 0} products</p>
              </div>
              
              <div className="flex justify-end gap-3 pt-3 border-t">
                <button onClick={() => openEdit(cat)} className="text-sm font-medium text-blue-600 hover:text-blue-800">Edit</button>
                <button onClick={() => handleDelete(cat.id, cat._count?.products)} className="text-sm font-medium text-red-600 hover:text-red-800">Delete</button>
              </div>
            </div>
          ))
        )}
      </div>

      {categories?.length === 0 && !isLoading && (
        <div className="text-center py-12 text-gray-500 bg-white rounded-lg shadow">
          No categories found. Click "Add Category" to create one.
        </div>
      )}

      <CategoryFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} categoryToEdit={editingCategory} />
    </div>
  );
}
