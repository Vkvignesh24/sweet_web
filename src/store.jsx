import { Link } from 'react-router-dom';
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import { api, readLocal, useLoad } from './shared';
const Context = createContext(null);
export const useShop = () => useContext(Context);
const key = (i) => `${i.type}:${i.id}:${i.variant || ''}`;
function merge(a, b) {
  const m = new Map();
  for (const i of [...a, ...b]) {
    const k = key(i);
    m.set(k, {
      ...i,
      quantity: Math.min(100, (m.get(k)?.quantity || 0) + i.quantity),
    });
  }
  return [...m.values()];
}
const owner = () => localStorage.getItem('bn-cart-owner');
function localGuest(k) {
  return owner() ? [] : readLocal(k, []);
}
export function ShopProvider({ children }) {
  const catalog = useLoad(() => api('/catalog')),
    settings = useLoad(() => api('/settings'));
  const [user, setUser] = useState(null),
    [ready, setReady] = useState(false),
    [cart, setCart] = useState(() => localGuest('bn-cart')),
    [wishlist, setWishlist] = useState(() => localGuest('bn-wish')),
    [toast, setToast] = useState('');
  const authGeneration = useRef(0);
  useEffect(() => {
    const generation = authGeneration.current;
    api('/auth/me')
      .then((u) => {
        if (generation !== authGeneration.current) return;
        const previous = owner();
        setCart((c) =>
          previous === u.id
            ? u.cart || []
            : previous
              ? u.cart || []
              : merge(c, u.cart || [])
        );
        setWishlist((w) =>
          previous
            ? u.wishlist || []
            : [...new Set([...w, ...(u.wishlist || [])])]
        );
        setUser(u);
        localStorage.setItem('bn-cart-owner', u.id);
      })
      .catch((error) => {
        if (generation !== authGeneration.current) return;
        if (error.status === 401 && owner()) {
          localStorage.removeItem('bn-cart-owner');
          setCart([]);
          setWishlist([]);
        }
      })
      .finally(() => setReady(true));
  }, []);
  useEffect(() => {
    if (!ready) return;
    localStorage.setItem('bn-cart', JSON.stringify(cart));
    if (user) {
      const t = setTimeout(
        () =>
          api('/cart', { method: 'PUT', body: { items: cart } }).catch(
            () => {}
          ),
        300
      );
      return () => clearTimeout(t);
    }
  }, [cart, user?.id, ready]);
  useEffect(() => {
    if (!ready) return;
    localStorage.setItem('bn-wish', JSON.stringify(wishlist));
    if (user) {
      const t = setTimeout(
        () =>
          api('/wishlist', { method: 'PUT', body: { items: wishlist } }).catch(
            () => {}
          ),
        300
      );
      return () => clearTimeout(t);
    }
  }, [wishlist, user?.id, ready]);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(''), 2800);
      return () => clearTimeout(t);
    }
  }, [toast]);
  useEffect(() => {
    let last = 0;
    function refresh() {
      if (document.visibilityState === 'visible' && Date.now() - last > 750) {
        last = Date.now();
        catalog.reload();
        settings.reload();
      }
    }
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  const signIn = (u) => {
    authGeneration.current++;
    const previous = owner();
    setCart((c) => (previous ? u.cart || [] : merge(c, u.cart || [])));
    setWishlist((w) =>
      previous ? u.wishlist || [] : [...new Set([...w, ...(u.wishlist || [])])]
    );
    localStorage.setItem('bn-cart-owner', u.id);
    setUser(u);
    setReady(true);
  };
  const signOut = async () => {
    await api('/auth/logout', { method: 'POST' });
    authGeneration.current++;
    setUser(null);
    localStorage.removeItem('bn-cart-owner');
    setCart([]);
    setWishlist([]);
  };
  const add = (p, v, q = 1) => {
    if (!(p.type === 'combo' ? p.price : v?.price)) {
      setToast('This product is not available for purchase yet');
      return false;
    }
    const id = String(p._id),
      variant = v?._id || '',
      stock = p.type === 'combo' ? p.stock : v?.stock || 0;
    const item = { type: p.type, id, variant, quantity: q };
    const previous = cart.find((x) => key(x) === key(item))?.quantity || 0;
    if (q + previous > Math.min(stock, 100)) {
      setToast('Not enough stock available for that quantity');
      return false;
    }
    setCart((c) => {
      const old = c.find((x) => key(x) === key(item));
      return [
        ...c.filter((x) => key(x) !== key(item)),
        { ...item, quantity: Math.min(stock, 100, (old?.quantity || 0) + q) },
      ];
    });
    setToast('Added to cart');
    return true;
  };
  const update = (item, qty) =>
    setCart((c) =>
      qty <= 0
        ? c.filter((i) => key(i) !== key(item))
        : c.map((i) =>
            key(i) === key(item) ? { ...i, quantity: Math.min(100, qty) } : i
          )
    );
  const toggle = (p) =>
    setWishlist((w) =>
      w.includes(p._id) ? w.filter((i) => i !== p._id) : [...w, p._id]
    );
  const data = catalog.data || { products: [], combos: [], categories: [] };
  const all = useMemo(() => [...data.products, ...data.combos], [catalog.data]);
  return (
    <Context.Provider
      value={{
        catalog,
        settings,
        data,
        all,
        user,
        setUser,
        ready,
        signIn,
        signOut,
        cart,
        setCart,
        update,
        add,
        wishlist,
        toggle,
        toast,
        setToast,
      }}
    >
      {children}
      {toast && (
        <div className="toast" role="status">
          {toast}
          {toast === 'Added to cart' && (
            <Link to="/cart" onClick={() => setToast('')}>
              View cart
            </Link>
          )}
        </div>
      )}
    </Context.Provider>
  );
}
