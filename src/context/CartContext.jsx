import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const CartCtx = createContext(null);
export const useCart = () => useContext(CartCtx);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [customer, setCustomer] = useState('');

  const add = useCallback((menu) => {
    setItems((list) => {
      const i = list.findIndex((x) => x.menuId === menu.id);
      if (i >= 0) return list.map((x, k) => (k === i ? { ...x, qty: x.qty + 1 } : x));
      return [...list, { menuId: menu.id, name: menu.nama, price: menu.harga, qty: 1 }];
    });
  }, []);
  const setQty = useCallback((menuId, qty) => {
    setItems((list) => (qty <= 0 ? list.filter((x) => x.menuId !== menuId) : list.map((x) => (x.menuId === menuId ? { ...x, qty } : x))));
  }, []);
  const clear = useCallback(() => {
    setItems([]);
    setCustomer('');
  }, []);
  const load = useCallback((list, cust = '') => {
    setItems(list.map((x) => ({ ...x })));
    setCustomer(cust);
  }, []);

  const total = items.reduce((a, i) => a + i.price * i.qty, 0);
  const count = items.reduce((a, i) => a + i.qty, 0);
  const value = useMemo(() => ({ items, customer, setCustomer, add, setQty, clear, load, total, count }), [items, customer, add, setQty, clear, load, total, count]);
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}
