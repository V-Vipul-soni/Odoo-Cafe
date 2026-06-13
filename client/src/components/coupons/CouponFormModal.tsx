import React, { useState, useEffect } from 'react';
import { Coupon, DiscountType } from '../../api/coupon.api';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Partial<Coupon>) => void;
  coupon?: Coupon | null;
  isLoading: boolean;
}

export default function CouponFormModal({ isOpen, onClose, onSubmit, coupon, isLoading }: Props) {
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<DiscountType>('PERCENTAGE');
  const [discountValue, setDiscountValue] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (coupon) {
      setCode(coupon.code);
      setDiscountType(coupon.discountType);
      setDiscountValue(coupon.discountValue.toString());
      setIsActive(coupon.isActive);
    } else {
      setCode('');
      setDiscountType('PERCENTAGE');
      setDiscountValue('');
      setIsActive(true);
    }
    setError('');
  }, [coupon, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!code || code.length < 3) return setError('Code must be at least 3 characters');
    const val = parseFloat(discountValue);
    if (isNaN(val) || val <= 0) return setError('Value must be greater than 0');
    if (discountType === 'PERCENTAGE' && val > 100) return setError('Percentage cannot exceed 100');

    onSubmit({
      code: code.toUpperCase(),
      discountType,
      discountValue: val,
      isActive
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h2 className="text-xl font-bold text-slate-800">{coupon ? 'Edit Coupon' : 'Create Coupon'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-xl font-medium border border-red-100">
              {error}
            </div>
          )}

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">Coupon Code</label>
              <input
                type="text"
                value={code}
                onChange={e => setCode(e.target.value.toUpperCase())}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all uppercase font-mono tracking-wider font-bold text-slate-800"
                placeholder="e.g. SUMMER24"
                maxLength={30}
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">Discount Type</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDiscountType('PERCENTAGE')}
                  className={`py-2.5 rounded-xl text-sm font-bold transition-all border ${discountType === 'PERCENTAGE' ? 'bg-purple-50 border-purple-200 text-purple-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >
                  Percentage (%)
                </button>
                <button
                  type="button"
                  onClick={() => setDiscountType('FIXED')}
                  className={`py-2.5 rounded-xl text-sm font-bold transition-all border ${discountType === 'FIXED' ? 'bg-orange-50 border-orange-200 text-orange-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >
                  Fixed Amount (₹)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">Discount Value</label>
              <div className="relative">
                {discountType === 'FIXED' && (
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <span className="text-slate-500 font-bold">₹</span>
                  </div>
                )}
                <input
                  type="number"
                  step="0.01"
                  value={discountValue}
                  onChange={e => setDiscountValue(e.target.value)}
                  className={`w-full py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-bold text-slate-800 ${discountType === 'FIXED' ? 'pl-8 pr-4' : 'px-4'}`}
                  placeholder={discountType === 'PERCENTAGE' ? "e.g. 15" : "e.g. 250"}
                />
                {discountType === 'PERCENTAGE' && (
                  <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                    <span className="text-slate-500 font-bold">%</span>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={e => setIsActive(e.target.checked)}
                    className="sr-only"
                  />
                  <div className={`block w-10 h-6 rounded-full transition-colors ${isActive ? 'bg-blue-500' : 'bg-slate-300'}`}></div>
                  <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${isActive ? 'transform translate-x-4' : ''}`}></div>
                </div>
                <span className="text-sm font-bold text-slate-700 group-hover:text-slate-900 transition-colors">Active Status</span>
              </label>
            </div>
          </div>

          <div className="mt-8 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 px-4 py-2.5 rounded-xl font-bold text-white bg-slate-900 hover:bg-slate-800 transition-colors disabled:opacity-50 flex items-center justify-center"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                coupon ? 'Update Coupon' : 'Create Coupon'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
