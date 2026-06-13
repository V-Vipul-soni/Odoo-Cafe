import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { paymentApi, PaymentMethod } from '../../api/payment.api';
import { useCart } from '../../contexts/CartContext';
import { formatPrice } from '../../utils/format';
import toast from 'react-hot-toast';
import { Wallet, CreditCard, QrCode } from 'lucide-react';
import ReceiptModal from './ReceiptModal';

export default function PaymentPanel() {
  const cart = useCart();
  const [activeTab, setActiveTab] = useState<'CASH' | 'CARD' | 'UPI'>('CASH');
  const [amountReceived, setAmountReceived] = useState<string>('');
  const [referenceNumber, setReferenceNumber] = useState<string>('');
  const [showReceipt, setShowReceipt] = useState(false);
  const [completedPaymentData, setCompletedPaymentData] = useState<any>(null);

  const { data: methods } = useQuery({
    queryKey: ['payment-methods'],
    queryFn: paymentApi.getPaymentMethods,
  });

  const enabledMethods = methods?.filter(m => m.isEnabled) || [];

  // Set default tab based on what's enabled
  useEffect(() => {
    if (enabledMethods.length > 0 && !enabledMethods.find(m => m.type === activeTab)) {
      setActiveTab(enabledMethods[0].type);
    }
  }, [enabledMethods, activeTab]);

  const { data: upiPayload } = useQuery({
    queryKey: ['upi-payload', cart.existingOrderId],
    queryFn: () => paymentApi.getUpiPayload(cart.existingOrderId!),
    enabled: activeTab === 'UPI' && !!cart.existingOrderId,
    retry: false
  });

  const payMut = useMutation({
    mutationFn: (data: any) => paymentApi.processPayment(cart.existingOrderId!, data),
    onSuccess: (data) => {
      setCompletedPaymentData(data);
      setShowReceipt(true);
      if (data.changeGiven > 0) {
        toast.success(`Payment recorded! Change Due: ${formatPrice(data.changeGiven)}`, { duration: 5000 });
      } else {
        toast.success('Payment recorded successfully!');
      }
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || err.message || 'Payment failed');
    }
  });

  const handlePay = () => {
    if (!cart.existingOrderId) return;

    if (activeTab === 'CASH') {
      const amt = parseFloat(amountReceived);
      if (isNaN(amt) || amt < cart.grandTotal) {
        toast.error('Amount received is less than grand total.');
        return;
      }
      payMut.mutate({ paymentMethodType: 'CASH', amountPaid: amt });
    } else if (activeTab === 'CARD') {
      if (!referenceNumber.trim()) {
        toast.error('Reference number is required for card payments.');
        return;
      }
      payMut.mutate({ paymentMethodType: 'CARD', referenceNumber });
    } else if (activeTab === 'UPI') {
      payMut.mutate({ paymentMethodType: 'UPI' });
    }
  };

  const getIcon = (type: string) => {
    if (type === 'CASH') return <Wallet className="w-5 h-5" />;
    if (type === 'CARD') return <CreditCard className="w-5 h-5" />;
    if (type === 'UPI') return <QrCode className="w-5 h-5" />;
    return null;
  };

  if (!enabledMethods || enabledMethods.length === 0) {
    return <div className="text-red-500 text-sm font-bold">No payment methods enabled. Contact Admin.</div>;
  }

  const numericAmount = parseFloat(amountReceived) || 0;
  const changeDue = Math.max(0, numericAmount - cart.grandTotal);
  const isValidCash = numericAmount >= cart.grandTotal;

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-white">
        {enabledMethods.map((method) => (
          <button
            key={method.type}
            onClick={() => setActiveTab(method.type)}
            className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
              activeTab === method.type ? 'bg-indigo-50 text-indigo-700 border-b-2 border-indigo-600' : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            {getIcon(method.type)}
            {method.type}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="p-5">
        {activeTab === 'CASH' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Amount Received (₹)</label>
              <input
                type="number"
                value={amountReceived}
                onChange={(e) => setAmountReceived(e.target.value)}
                placeholder={cart.grandTotal.toString()}
                className="w-full text-2xl font-black text-slate-900 bg-white border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all"
              />
            </div>
            <div className="flex justify-between items-center bg-slate-200/50 p-4 rounded-xl">
              <span className="font-bold text-slate-600">Change Due</span>
              <span className={`text-2xl font-black ${!isValidCash && numericAmount > 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                {formatPrice(changeDue)}
              </span>
            </div>
            <button
              onClick={handlePay}
              disabled={!isValidCash || payMut.isPending}
              className="w-full bg-emerald-500 text-white font-black rounded-xl py-4 shadow-[0_5px_15px_rgba(16,185,129,0.3)] hover:bg-emerald-600 disabled:opacity-50 transition-all flex justify-center items-center gap-2"
            >
              Confirm Cash Payment
            </button>
          </div>
        )}

        {activeTab === 'CARD' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Reference / Transaction ID</label>
              <input
                type="text"
                value={referenceNumber}
                onChange={(e) => setReferenceNumber(e.target.value)}
                placeholder="Enter machine txn ID"
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all"
              />
            </div>
            <button
              onClick={handlePay}
              disabled={!referenceNumber.trim() || payMut.isPending}
              className="w-full bg-blue-500 text-white font-black rounded-xl py-4 shadow-[0_5px_15px_rgba(59,130,246,0.3)] hover:bg-blue-600 disabled:opacity-50 transition-all flex justify-center items-center gap-2"
            >
              Confirm Card Payment
            </button>
          </div>
        )}

        {activeTab === 'UPI' && (
          <div className="space-y-4 flex flex-col items-center">
            {upiPayload ? (
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center">
                <QRCodeSVG value={upiPayload.payload} size={180} />
                <div className="mt-3 text-slate-500 font-medium text-sm">Scan with any UPI app</div>
                <div className="text-2xl font-black text-slate-900 mt-1">{formatPrice(cart.grandTotal)}</div>
              </div>
            ) : (
              <div className="h-[240px] flex items-center justify-center text-slate-400">Loading QR...</div>
            )}
            <button
              onClick={handlePay}
              disabled={payMut.isPending}
              className="w-full bg-purple-600 text-white font-black rounded-xl py-4 shadow-[0_5px_15px_rgba(147,51,234,0.3)] hover:bg-purple-700 disabled:opacity-50 transition-all flex justify-center items-center gap-2"
            >
              Payment Received — Confirm
            </button>
          </div>
        )}
      </div>

      {showReceipt && completedPaymentData && (
        <ReceiptModal
          paymentData={completedPaymentData}
          onClose={() => {
            setShowReceipt(false);
            cart.dispatch({ type: 'CLEAR_CART' });
            window.location.href = '/pos/tables';
          }}
        />
      )}
    </div>
  );
}
