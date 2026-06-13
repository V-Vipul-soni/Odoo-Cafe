import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { orderApi } from '../../api/order.api';
import { tableApi } from '../../api/table.api';
import { api } from '../../lib/axios';
import { useCart } from '../../contexts/CartContext';
import Cart from '../../components/pos/Cart';
import ProductCard from '../../components/pos/ProductCard';
import { useRealtimeTable } from '../../hooks/useRealtimeTable';

export default function Order() {
  const { tableId } = useParams<{ tableId: string }>();
  useRealtimeTable(tableId);
  const navigate = useNavigate();
  const cart = useCart();
  
  const [activeTab, setActiveTab] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // 1. Mount data: Fetch Table and Existing Draft Order
  useEffect(() => {
    if (!tableId) return;

    const init = async () => {
      try {
        const tables = await tableApi.getStatus();
        const table = tables.find((t: any) => t.id === tableId);
        if (table) {
          cart.dispatch({ type: 'SET_TABLE', payload: { tableId, tableName: `Table ${table.number}` } });
        } else {
          cart.dispatch({ type: 'SET_TABLE', payload: { tableId, tableName: `Unknown Table` } });
        }

        // Check for existing active order
        const orders = await orderApi.list({ tableId });
        const activeOrder = orders.find((o: any) => !['PAID', 'CANCELLED'].includes(o.status));
        
        if (activeOrder) {
          // Preload items
          const itemsToLoad = (activeOrder.items || []).map((i: any) => ({
            productId: i.productId,
            productName: i.product.name,
            categoryColor: i.product.category?.colorHex || '#ccc',
            unitPrice: parseFloat(i.unitPrice.toString()),
            quantity: i.quantity,
            taxRate: parseFloat(i.product.taxRate.toString())
          }));
          cart.dispatch({ 
            type: 'LOAD_EXISTING_ORDER', 
            payload: { 
              orderId: activeOrder.id, 
              orderStatus: activeOrder.status,
              items: itemsToLoad,
              couponCode: activeOrder.coupon?.code || null,
              discountAmount: parseFloat(activeOrder.discountTotal?.toString() || '0')
            } 
          });
          
          if (activeOrder.customer) {
            cart.dispatch({ type: 'SET_CUSTOMER', payload: { id: activeOrder.customer.id, name: activeOrder.customer.name } });
          }
        } else {
          // No draft, make sure we clear any stale state
          cart.dispatch({ type: 'CLEAR_CART' });
          // Re-apply table ID since CLEAR_CART wiped it
          cart.dispatch({ type: 'SET_TABLE', payload: { tableId, tableName: table ? `Table ${table.number}` : 'Unknown Table' } });
        }
      } catch (err) {
        console.error("Failed to init table order", err);
      }
    };
    init();
  }, [tableId]); // Intentionally omitting cart.dispatch to prevent loops

  // 2. Fetch Categories & Products
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => { const res = await api.get('/categories'); return res.data.data; }
  });

  const { data: products } = useQuery({
    queryKey: ['products'],
    queryFn: async () => { const res = await api.get('/products'); return res.data.data; }
  });

  // Filter products
  const activeProducts = (products || []).filter((p: any) => p.isActive);
  const displayedProducts = activeProducts.filter((p: any) => {
    const matchesTab = activeTab === 'ALL' || p.categoryId === activeTab;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="h-screen w-full flex bg-[#f4f7fb] font-sans overflow-hidden">
      
      {/* LEFT: Product Grid (60%) */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Navigation & Search */}
        <div className="bg-white/80 backdrop-blur-xl px-8 py-5 border-b border-slate-200/60 flex items-center justify-between shadow-[0_4px_30px_rgba(0,0,0,0.03)] z-10">
          <button 
            onClick={() => navigate('/pos/tables')}
            className="w-10 h-10 flex items-center justify-center bg-slate-100 text-slate-600 rounded-full hover:bg-slate-200 transition-colors"
          >
            ←
          </button>
          
          <div className="flex-1 max-w-md mx-6">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-100 border-transparent rounded-2xl text-sm font-medium focus:bg-white focus:border-slate-300 focus:ring-0 transition-all placeholder-slate-400"
              />
            </div>
          </div>
        </div>

        {/* Categories Tabs */}
        <div className="px-8 pt-6 pb-2">
          <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-2">
            <button
              onClick={() => setActiveTab('ALL')}
              className={`px-5 py-2.5 rounded-full font-bold text-sm whitespace-nowrap transition-all ${activeTab === 'ALL' ? 'bg-slate-900 text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
            >
              All Items
            </button>
            {categories?.map((cat: any) => (
              <button
                key={cat.id}
                onClick={() => setActiveTab(cat.id)}
                className={`px-5 py-2.5 rounded-full font-bold text-sm whitespace-nowrap transition-all flex items-center gap-2 border ${activeTab === cat.id ? 'bg-white shadow-md border-slate-300' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                style={activeTab === cat.id ? { color: cat.colorHex, borderColor: cat.colorHex } : {}}
              >
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.colorHex }} />
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto px-8 pb-8">
          {displayedProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-slate-400">
              <p className="font-bold">No products found</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {displayedProducts.map((prod: any) => {
                const category = categories?.find((c: any) => c.id === prod.categoryId);
                return (
                  <ProductCard 
                    key={prod.id} 
                    product={prod} 
                    categoryColor={category?.colorHex || '#ccc'} 
                    onClick={() => {
                      cart.dispatch({
                        type: 'ADD_ITEM',
                        payload: {
                          productId: prod.id,
                          productName: prod.name,
                          categoryColor: category?.colorHex || '#ccc',
                          unitPrice: parseFloat(prod.price),
                          taxRate: parseFloat(prod.taxRate)
                        }
                      });
                    }}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT: Cart Sidebar (40%) */}
      <div className="w-[400px] xl:w-[450px] shrink-0 h-full z-20">
        <Cart />
      </div>

    </div>
  );
}
