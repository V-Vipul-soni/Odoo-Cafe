import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productApi } from '../../api/product.api';
import { categoryApi } from '../../api/category.api';
import { Product, Category } from '../../types/catalog.types';
import CategoryFormModal from './CategoryFormModal';
import toast from 'react-hot-toast';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  productToEdit?: Product | null;
}

export default function ProductFormModal({ isOpen, onClose, productToEdit }: Props) {
  const queryClient = useQueryClient();
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  
  const initialData = {
    name: '',
    categoryId: '',
    price: '',
    uom: 'pcs',
    taxRate: '5.00',
    description: '',
    kdsVisible: true,
  };
  
  const [formData, setFormData] = useState(initialData);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: categoryApi.list,
  });

  useEffect(() => {
    if (productToEdit && isOpen) {
      setFormData({
        name: productToEdit.name,
        categoryId: productToEdit.categoryId,
        price: Number(productToEdit.price).toString(),
        uom: productToEdit.uom,
        taxRate: Number(productToEdit.taxRate).toString(),
        description: productToEdit.description || '',
        kdsVisible: productToEdit.kdsVisible,
      });
    } else if (isOpen) {
      setFormData(initialData);
    }
    setFieldErrors({});
  }, [productToEdit, isOpen]);

  // Pre-select the newest category if one was just created
  useEffect(() => {
    if (categories?.length && !formData.categoryId) {
      setFormData(prev => ({ ...prev, categoryId: categories[0].id }));
    }
  }, [categories]);

  const mutation = useMutation({
    mutationFn: (data: any) => {
      const payload = {
        ...data,
        price: Number(data.price),
        taxRate: Number(data.taxRate),
      };
      return productToEdit ? productApi.update(productToEdit.id, payload) : productApi.create(payload);
    },
    onSuccess: () => {
      toast.success(productToEdit ? 'Product updated' : 'Product created');
      queryClient.invalidateQueries({ queryKey: ['products'] });
      onClose();
    },
    onError: (error: any) => {
      if (error.response?.data?.fields) {
        setFieldErrors(error.response.data.fields);
      } else {
        toast.error(error.response?.data?.message || 'Operation failed');
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.categoryId) return toast.error('Please select a category');
    mutation.mutate(formData);
  };

  return (
    <>
      <Modal title={productToEdit ? "Edit Product" : "Add Product"} isOpen={isOpen} onClose={onClose}>
        <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto p-1">
          <div>
            <label className="block text-sm font-medium text-gray-700">Product Name</label>
            <input required type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="mt-1 block w-full rounded border p-2" />
            {fieldErrors.name && <p className="text-red-500 text-xs mt-1">{fieldErrors.name}</p>}
          </div>

          <div>
            <div className="flex justify-between items-center">
              <label className="block text-sm font-medium text-gray-700">Category</label>
              <button type="button" onClick={() => setIsCategoryModalOpen(true)} className="text-xs text-blue-600 hover:underline">
                + New Category
              </button>
            </div>
            <select required value={formData.categoryId} onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })} className="mt-1 block w-full rounded border p-2 bg-white">
              <option value="" disabled>Select a category</option>
              {categories?.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {fieldErrors.categoryId && <p className="text-red-500 text-xs mt-1">{fieldErrors.categoryId}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Price (₹)</label>
              <input required type="number" step="0.01" min="0" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} className="mt-1 block w-full rounded border p-2" />
              {fieldErrors.price && <p className="text-red-500 text-xs mt-1">{fieldErrors.price}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">UOM</label>
              <input required type="text" value={formData.uom} onChange={(e) => setFormData({ ...formData, uom: e.target.value })} placeholder="pcs" className="mt-1 block w-full rounded border p-2" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Tax Rate (%)</label>
            <input required type="number" step="0.01" min="0" max="100" value={formData.taxRate} onChange={(e) => setFormData({ ...formData, taxRate: e.target.value })} className="mt-1 block w-full rounded border p-2" />
            {fieldErrors.taxRate && <p className="text-red-500 text-xs mt-1">{fieldErrors.taxRate}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="mt-1 block w-full rounded border p-2 h-20" />
          </div>

          <div className="flex items-center gap-2">
            <input type="checkbox" id="kdsVisible" checked={formData.kdsVisible} onChange={(e) => setFormData({ ...formData, kdsVisible: e.target.checked })} className="h-4 w-4 text-blue-600 rounded" />
            <label htmlFor="kdsVisible" className="text-sm text-gray-700">Visible on Kitchen Display System (KDS)</label>
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <button type="button" onClick={onClose} className="rounded border px-4 py-2 text-sm font-medium">Cancel</button>
            <button type="submit" disabled={mutation.isPending} className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
              {mutation.isPending ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </form>
      </Modal>
      
      {/* Nested modal that renders independently over top */}
      <CategoryFormModal 
        isOpen={isCategoryModalOpen} 
        onClose={() => setIsCategoryModalOpen(false)} 
      />
    </>
  );
}
