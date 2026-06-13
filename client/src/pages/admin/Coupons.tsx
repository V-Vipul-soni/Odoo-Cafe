import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { couponApi, Coupon } from '../../api/coupon.api';
import CouponFormModal from '../../components/coupons/CouponFormModal';

export default function AdminCoupons() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);

  const { data: coupons, isLoading } = useQuery({
    queryKey: ['coupons'],
    queryFn: couponApi.list
  });

  const createMutation = useMutation({
    mutationFn: couponApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      setIsModalOpen(false);
      toast.success('Coupon created');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create coupon');
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string, data: Partial<Coupon> }) => couponApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      setIsModalOpen(false);
      toast.success('Coupon updated');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update coupon');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: couponApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      toast.success('Coupon deleted');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete coupon');
    }
  });

  const handleSubmit = (data: Partial<Coupon>) => {
    if (editingCoupon) {
      updateMutation.mutate({ id: editingCoupon.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleToggleActive = (coupon: Coupon) => {
    updateMutation.mutate({ id: coupon.id, data: { isActive: !coupon.isActive } });
  };

  if (isLoading) return <div className="p-8 text-slate-500">Loading coupons...</div>;

  return (
    <div className="p-8 max-w-7xl mx-auto font-sans">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Coupons</h1>
          <p className="text-slate-500 mt-1 font-medium">Manage discount codes and promotional offers.</p>
        </div>
        <button
          onClick={() => { setEditingCoupon(null); setIsModalOpen(true); }}
          className="bg-slate-900 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/20 flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Add Coupon
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-100">
              <th className="p-5 text-xs font-bold text-slate-400 uppercase tracking-wider">Code</th>
              <th className="p-5 text-xs font-bold text-slate-400 uppercase tracking-wider">Type</th>
              <th className="p-5 text-xs font-bold text-slate-400 uppercase tracking-wider">Value</th>
              <th className="p-5 text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
              <th className="p-5 text-xs font-bold text-slate-400 uppercase tracking-wider">Created</th>
              <th className="p-5 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {coupons?.map(coupon => (
              <tr key={coupon.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="p-5">
                  <span className="font-mono font-bold text-slate-800 bg-slate-100 px-2 py-1 rounded-md">{coupon.code}</span>
                </td>
                <td className="p-5">
                  {coupon.discountType === 'PERCENTAGE' ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-50 text-purple-700 border border-purple-100">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 14.5l-3-3m0 0l3-3m-3 3h16" /></svg>
                      Percentage
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-orange-50 text-orange-700 border border-orange-100">
                      <span className="text-[10px]">₹</span>
                      Fixed Amount
                    </span>
                  )}
                </td>
                <td className="p-5">
                  <span className="font-bold text-slate-800 text-lg">
                    {coupon.discountType === 'PERCENTAGE' ? `${coupon.discountValue}%` : `₹${coupon.discountValue}`}
                  </span>
                </td>
                <td className="p-5">
                  <button 
                    onClick={() => handleToggleActive(coupon)}
                    disabled={updateMutation.isPending}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${coupon.isActive ? 'bg-blue-500' : 'bg-slate-200'}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${coupon.isActive ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </td>
                <td className="p-5">
                  <span className="text-sm font-medium text-slate-500">
                    {new Date(coupon.createdAt).toLocaleDateString()}
                  </span>
                </td>
                <td className="p-5 text-right">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => { setEditingCoupon(coupon); setIsModalOpen(true); }}
                      className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => { if(confirm('Delete coupon?')) deleteMutation.mutate(coupon.id) }}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {coupons?.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-500 font-medium">
                  No coupons found. Create one to get started!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <CouponFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        coupon={editingCoupon}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />
    </div>
  );
}
