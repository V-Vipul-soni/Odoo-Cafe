import React, { useEffect } from 'react';
import { formatPrice } from '../../utils/format';
import { Printer, X } from 'lucide-react';

interface ReceiptModalProps {
  paymentData: any;
  onClose: () => void;
}

export default function ReceiptModal({ paymentData, onClose }: ReceiptModalProps) {
  const { order, payment, changeGiven } = paymentData;

  // Prevent background scrolling while modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const shortOrderId = order.id.split('-').pop();
  const dateStr = new Date(payment.paidAt).toLocaleString();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm print:bg-white print:backdrop-blur-none print:items-start print:justify-start">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col max-h-[90vh] print:shadow-none print:max-w-full print:max-h-full print:rounded-none">
        
        {/* Receipt Header */}
        <div className="p-6 text-center border-b border-dashed border-slate-300 print:p-0 print:pb-4 print:border-b-2 print:border-black">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">CAFE POS</h2>
          <p className="text-slate-500 text-sm mt-1">123 Coffee Street, Bean City</p>
          <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between text-xs text-slate-500 print:text-black font-mono">
            <span>Order #{shortOrderId}</span>
            <span>{dateStr}</span>
          </div>
        </div>

        {/* Receipt Items (Will need to fetch items if we want them detailed, but for now we have totals from order) */}
        {/* Note: In a real system, you'd pass order.items to this modal. Assuming we don't have them in the response, we just show totals. */}
        <div className="p-6 flex-1 overflow-y-auto print:p-0 print:py-4 print:overflow-visible">
          <div className="space-y-2 mb-6 font-mono text-sm">
            <div className="flex justify-between text-slate-600 print:text-black">
              <span>Subtotal</span>
              <span>{formatPrice(parseFloat(order.subtotal))}</span>
            </div>
            <div className="flex justify-between text-slate-600 print:text-black">
              <span>Tax</span>
              <span>{formatPrice(parseFloat(order.taxTotal))}</span>
            </div>
            {parseFloat(order.discountTotal) > 0 && (
              <div className="flex justify-between text-slate-600 print:text-black">
                <span>Discount</span>
                <span>-{formatPrice(parseFloat(order.discountTotal))}</span>
              </div>
            )}
          </div>

          <div className="flex justify-between text-xl font-black text-slate-900 pt-4 border-t border-dashed border-slate-300 print:text-black print:border-black">
            <span>TOTAL</span>
            <span>{formatPrice(parseFloat(order.grandTotal))}</span>
          </div>
          
          <div className="mt-6 pt-6 border-t border-slate-100 space-y-2 font-mono text-sm print:border-black print:pt-4">
            <div className="flex justify-between text-slate-600 print:text-black">
              <span>Payment ({paymentData.payment.paymentMethodId /* Ideally map to name */})</span>
              <span>{formatPrice(parseFloat(payment.amountPaid))}</span>
            </div>
            {changeGiven > 0 && (
              <div className="flex justify-between font-bold text-slate-900 print:text-black">
                <span>Change Due</span>
                <span>{formatPrice(changeGiven)}</span>
              </div>
            )}
            {payment.referenceNumber && (
              <div className="flex justify-between text-xs text-slate-400 print:text-black mt-2">
                <span>Ref:</span>
                <span>{payment.referenceNumber}</span>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 text-center bg-slate-50 print:bg-white print:p-0 print:pt-4">
          <p className="font-bold text-slate-600 print:text-black mb-6">Thank you for visiting!</p>
          <div className="flex gap-3 print:hidden">
            <button
              onClick={handlePrint}
              className="flex-1 flex items-center justify-center gap-2 bg-slate-900 text-white font-bold rounded-xl py-3 hover:bg-slate-800 transition-colors"
            >
              <Printer className="w-5 h-5" /> Print
            </button>
            <button
              onClick={onClose}
              className="px-4 flex items-center justify-center bg-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-300 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Print CSS Injection */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print\\:bg-white, .print\\:bg-white * {
            visibility: visible;
          }
          .print\\:bg-white {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
