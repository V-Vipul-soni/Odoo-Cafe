import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { customerApi } from '../../api/customer.api';
import { useDebounce } from '../../hooks/useDebounce';
import { useClickOutside } from '../../hooks/useClickOutside';
import { useCart } from '../../contexts/CartContext';
import CreateCustomerModal from './CreateCustomerModal';

export default function CustomerAssign() {
  const { customerId, customerName, setCustomer } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const debouncedQuery = useDebounce(query, 300);

  const containerRef = useClickOutside<HTMLDivElement>(() => setIsOpen(false));

  const { data: results, isFetching } = useQuery({
    queryKey: ['customers', 'search', debouncedQuery],
    queryFn: () => customerApi.search(debouncedQuery),
    enabled: debouncedQuery.length > 0,
  });

  // Handle truncation
  const displayBadgeName = customerName && customerName.length > 15 
    ? customerName.substring(0, 15) + '...' 
    : customerName;

  if (customerId) {
    return (
      <div className="inline-flex items-center gap-2 bg-slate-900 text-white px-3 py-1.5 rounded-full shadow-sm text-sm font-bold">
        <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
        <span>{displayBadgeName}</span>
        <button 
          onClick={() => setCustomer(null, null)}
          className="ml-1 text-slate-400 hover:text-white transition-colors"
        >
          ×
        </button>
      </div>
    );
  }

  return (
    <div className="relative" ref={containerRef}>
      <button 
        onClick={() => { setIsOpen(!isOpen); setQuery(''); }}
        className="inline-flex items-center gap-2 bg-white text-slate-700 border border-slate-200 hover:border-slate-300 px-4 py-2 rounded-full shadow-sm text-sm font-bold transition-all active:scale-95"
      >
        <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
        </svg>
        Assign Customer
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 overflow-hidden transform origin-top-right transition-all">
          <div className="p-3 border-b border-slate-100 bg-slate-50/50">
            <input
              type="text"
              autoFocus
              placeholder="Search by name, email, or phone..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent placeholder-slate-400"
            />
          </div>

          <div className="max-h-60 overflow-y-auto">
            {debouncedQuery.length > 0 ? (
              isFetching ? (
                <div className="p-4 text-center text-sm font-medium text-slate-400 animate-pulse">Searching...</div>
              ) : results && results.length > 0 ? (
                <div className="py-2">
                  {results.map(cust => (
                    <button
                      key={cust.id}
                      onClick={() => { setCustomer(cust.id, cust.name); setIsOpen(false); }}
                      className="w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0 flex flex-col group"
                    >
                      <span className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{cust.name}</span>
                      <div className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-3">
                        {cust.phone && <span>📞 {cust.phone}</span>}
                        {cust.email && <span>✉️ {cust.email}</span>}
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-6 text-center text-sm font-medium text-slate-500">
                  No customers found matching "{debouncedQuery}"
                </div>
              )
            ) : (
              <div className="p-6 text-center text-sm font-medium text-slate-400">
                Type at least 1 character to search.
              </div>
            )}
          </div>

          <div className="p-3 bg-slate-50 border-t border-slate-100">
            <button 
              onClick={() => { setIsModalOpen(true); setIsOpen(false); }}
              className="w-full bg-white border border-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-sm shadow-sm hover:bg-slate-100 transition-colors"
            >
              + Create New Customer
            </button>
          </div>
        </div>
      )}

      <CreateCustomerModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        initialName={query}
        onSuccess={(cust) => setCustomer(cust.id, cust.name)}
      />
    </div>
  );
}
