export const buildUpiPayload = (upiId: string, amount: number, merchantName: string): string => {
  const pa = encodeURIComponent(upiId);
  const pn = encodeURIComponent(merchantName);
  const am = amount.toFixed(2);
  const cu = 'INR';
  const tn = encodeURIComponent('CafePOS');

  return `upi://pay?pa=${pa}&pn=${pn}&am=${am}&cu=${cu}&tn=${tn}`;
};
