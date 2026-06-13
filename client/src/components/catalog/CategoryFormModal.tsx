import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { categoryApi } from '../../api/category.api';
import { Category } from '../../types/catalog.types';
import toast from 'react-hot-toast';

const PRESET_COLORS = ["#3B82F6","#F59E0B","#EC4899","#10B981","#8B5CF6","#EF4444","#F97316","#6366F1"];

interface Props {
  isOpen: boolean;
  onClose: () => void;
  categoryToEdit?: Category | null;
}

export default function CategoryFormModal({ isOpen, onClose, categoryToEdit }: Props) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({ name: '', colorHex: '#3B82F6' });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (categoryToEdit && isOpen) {
      setFormData({ name: categoryToEdit.name, colorHex: categoryToEdit.colorHex });
    } else if (isOpen) {
      setFormData({ name: '', colorHex: '#3B82F6' });
    }
    setFieldErrors({});
  }, [categoryToEdit, isOpen]);

  const mutation = useMutation({
    mutationFn: (data: typeof formData) => 
      categoryToEdit ? categoryApi.update(categoryToEdit.id, data) : categoryApi.create(data),
    onSuccess: () => {
      toast.success(categoryToEdit ? 'Category updated' : 'Category created');
      queryClient.invalidateQueries({ queryKey: ['categories'] });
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
    mutation.mutate(formData);
  };

  return (
    <Modal title={categoryToEdit ? "Edit Category" : "Add Category"} isOpen={isOpen} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Category Name</label>
          <input required type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="mt-1 block w-full rounded border p-2" />
          {fieldErrors.name && <p className="text-red-500 text-xs mt-1">{fieldErrors.name}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Category Color</label>
          <div className="flex flex-wrap gap-2 mb-2">
            {PRESET_COLORS.map(color => (
              <button
                key={color}
                type="button"
                onClick={() => setFormData({ ...formData, colorHex: color })}
                className={`w-8 h-8 rounded-full border-2 ${formData.colorHex.toUpperCase() === color ? 'border-gray-900 shadow-md transform scale-110' : 'border-transparent'}`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-sm text-gray-500">Custom:</span>
            <input 
              type="color" 
              value={formData.colorHex} 
              onChange={(e) => setFormData({ ...formData, colorHex: e.target.value })}
              className="h-8 w-16 cursor-pointer rounded border p-0.5"
            />
            <span className="text-sm font-mono text-gray-600">{formData.colorHex.toUpperCase()}</span>
          </div>
          {fieldErrors.colorHex && <p className="text-red-500 text-xs mt-1">{fieldErrors.colorHex}</p>}
        </div>

        <div className="flex justify-end gap-2 mt-6">
          <button type="button" onClick={onClose} className="rounded border px-4 py-2 text-sm font-medium">Cancel</button>
          <button type="submit" disabled={mutation.isPending} className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
            {mutation.isPending ? 'Saving...' : 'Save Category'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
