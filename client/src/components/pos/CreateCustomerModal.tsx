import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { customerApi } from '../../api/customer.api';
import Modal from '../ui/Modal';
import toast from 'react-hot-toast';
import { Customer } from '../../types/customer.types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (customer: Customer) => void;
  initialName?: string;
}

export default function CreateCustomerModal({ isOpen, onClose, onSuccess, initialName = '' }: Props) {
  const [form, setForm] = useState({ name: initialName, email: '', phone: '' });

  // Update name if prop changes while closed
  React.useEffect(() => {
    if (isOpen) {
      setForm(prev => ({ ...prev, name: initialName }));
    } else {
      // reset on close
      setForm({ name: '', email: '', phone: '' });
    }
  }, [isOpen, initialName]);

  const createMut = useMutation({
    mutationFn: customerApi.create,
    onSuccess: (newCustomer) => {
      toast.success('Customer added');
      onSuccess(newCustomer);
      onClose();
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to create customer')
  });

  return (
    <Modal title="New Customer" isOpen={isOpen} onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); createMut.mutate(form); }} className="space-y-5 pt-2">
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-1">Full Name <span className="text-red-500">*</span></label>
          <input required autoFocus type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border-slate-300 shadow-sm p-3 bg-slate-50 font-medium" placeholder="Jane Doe" />
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-1">Email Address <span className="text-slate-400 font-normal">(Optional)</span></label>
          <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border-slate-300 shadow-sm p-3 bg-slate-50 font-medium" placeholder="jane@example.com" />
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-1">Phone Number <span className="text-slate-400 font-normal">(Optional)</span></label>
          <input type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border-slate-300 shadow-sm p-3 bg-slate-50 font-medium" placeholder="555-0123" />
        </div>
        <button type="submit" disabled={createMut.isPending} className="w-full bg-slate-900 text-white rounded-xl py-3.5 font-bold shadow-lg hover:bg-slate-800 transition-colors">
          Save Customer
        </button>
      </form>
    </Modal>
  );
}
