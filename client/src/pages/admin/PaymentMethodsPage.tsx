import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { paymentApi, PaymentMethod } from '../../api/payment.api';
import toast from 'react-hot-toast';
import { Wallet, CreditCard, QrCode } from 'lucide-react';

export default function PaymentMethodsPage() {
  const queryClient = useQueryClient();
  const [upiInput, setUpiInput] = useState<string>('');

  const { data: methods, isLoading } = useQuery({
    queryKey: ['payment-methods'],
    queryFn: paymentApi.getPaymentMethods,
  });

  const updateMut = useMutation({
    mutationFn: (args: { type: string; isEnabled: boolean; upiId?: string }) => 
      paymentApi.updatePaymentMethod(args.type, { isEnabled: args.isEnabled, upiId: args.upiId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-methods'] });
      toast.success('Payment method updated');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || err.message || 'Failed to update');
    }
  });

  if (isLoading) return <div className="p-8">Loading...</div>;

  const getIcon = (type: string) => {
    if (type === 'CASH') return <Wallet className="w-8 h-8 text-emerald-500" />;
    if (type === 'CARD') return <CreditCard className="w-8 h-8 text-blue-500" />;
    if (type === 'UPI') return <QrCode className="w-8 h-8 text-purple-500" />;
    return null;
  };

  const cashMethod = methods?.find(m => m.type === 'CASH');
  const cardMethod = methods?.find(m => m.type === 'CARD');
  const upiMethod = methods?.find(m => m.type === 'UPI');

  const handleToggle = (method: PaymentMethod) => {
    updateMut.mutate({ type: method.type, isEnabled: !method.isEnabled, upiId: method.upiId || undefined });
  };

  const handleSaveUpi = () => {
    if (!upiMethod) return;
    updateMut.mutate({ type: 'UPI', isEnabled: upiMethod.isEnabled, upiId: upiInput || undefined });
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900">Payment Methods</h1>
        <p className="text-slate-500 mt-2">Configure how your store accepts payments.</p>
      </div>

      <div className="grid gap-6">
        {/* CASH */}
        {cashMethod && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="bg-emerald-50 p-4 rounded-xl">
                {getIcon('CASH')}
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">Cash</h3>
                <p className="text-slate-500 text-sm">Accept physical cash payments.</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" checked={cashMethod.isEnabled} onChange={() => handleToggle(cashMethod)} />
              <div className="w-14 h-7 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-indigo-600"></div>
            </label>
          </div>
        )}

        {/* CARD */}
        {cardMethod && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="bg-blue-50 p-4 rounded-xl">
                {getIcon('CARD')}
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">Credit / Debit Card</h3>
                <p className="text-slate-500 text-sm">Standalone EDC machine integration.</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" checked={cardMethod.isEnabled} onChange={() => handleToggle(cardMethod)} />
              <div className="w-14 h-7 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-indigo-600"></div>
            </label>
          </div>
        )}

        {/* UPI */}
        {upiMethod && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="bg-purple-50 p-4 rounded-xl">
                  {getIcon('UPI')}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">UPI QR Code</h3>
                  <p className="text-slate-500 text-sm">Dynamic QR generation for GPay, PhonePe, Paytm.</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" checked={upiMethod.isEnabled} onChange={() => handleToggle(upiMethod)} />
                <div className="w-14 h-7 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>

            {upiMethod.isEnabled && (
              <div className="pl-20 pr-4 pt-4 border-t border-slate-100 flex items-end gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold text-slate-700 mb-2">Store UPI ID / VPA</label>
                  <input
                    type="text"
                    defaultValue={upiMethod.upiId || ''}
                    onChange={(e) => setUpiInput(e.target.value)}
                    placeholder="e.g. merchant@sbi"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all"
                  />
                </div>
                <button
                  onClick={handleSaveUpi}
                  className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-slate-800 transition-colors"
                >
                  Save ID
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
