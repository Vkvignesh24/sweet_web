import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ShoppingBag,
  CheckCircle,
  Trash2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { useShop } from '../../store';
import {
  api,
  Pic,
  money,
  Field,
  State,
  Empty,
  useLoad,
  Status,
  date,
  readLocal,
} from '../../shared';
import { url } from '../../cards';
import {
  randomId,
  fingerprint,
  useQuote,
  Summary,
  blank,
} from '../../checkout.jsx';
import './checkout.css';
function CheckoutContent() {
  const { cart, setCart, user, ready, setUser, catalog } = useShop(),
    nav = useNavigate();
  const coupon = sessionStorage.getItem('bn-coupon') || '';
  const quote = useQuote(cart, coupon);
  const [customer, setCustomer] = useState(blank),
    [save, setSave] = useState(false),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  const key = useRef(randomId());
  const guest = useRef(randomId());
  const attempt = useRef(null);
  useEffect(() => {
    if (user)
      setCustomer((c) => ({
        ...c,
        name: c.name || user.name,
        email: c.email || user.email,
      }));
  }, [user]);
  const update = (k, v) => setCustomer((c) => ({ ...c, [k]: v }));
  async function submit(e) {
    e.preventDefault();
    if (busy || !ready || quote.loading || !quote.data || quote.error) return;
    setError('');
    setBusy(true);
    try {
      const signature = await fingerprint(
        JSON.stringify({
          items: cart,
          coupon,
          customer,
          owner: user?.id || 'guest',
        })
      );
      const payload = JSON.stringify({
        items: cart,
        coupon,
        customer,
        owner: user?.id || 'guest',
      });
      let pending = readLocal('bn-pending', null);
      if (attempt.current === payload) {
      } else if (signature && pending?.signature === signature) {
        key.current = pending.key;
        guest.current = pending.guest;
      } else {
        key.current = randomId();
        guest.current = randomId();
        if (signature)
          localStorage.setItem(
            'bn-pending',
            JSON.stringify({
              signature,
              key: key.current,
              guest: guest.current,
            })
          );
      }
      attempt.current = payload;
      const order = await api('/orders', {
        method: 'POST',
        body: {
          items: cart,
          coupon,
          customer,
          key: key.current,
          guestSecret: guest.current,
          accountExpected: !!user,
        },
      });
      if (!user) {
        const stored = readLocal('bn-guest-orders', []);
        localStorage.setItem(
          'bn-guest-orders',
          JSON.stringify([
            { id: order._id, secret: guest.current, number: order.number },
            ...stored.filter((x) => x.id !== order._id),
          ])
        );
      }
      if (save && user) {
        try {
          const u = await api('/auth/profile', {
            method: 'PATCH',
            body: {
              addresses: [...(user.addresses || []), customer].slice(-10),
            },
          });
          setUser(u);
        } catch {}
      }
      localStorage.removeItem('bn-pending');
      sessionStorage.removeItem('bn-coupon');
      setCart([]);
      catalog.reload();
      nav('/order-success/' + order._id, { replace: true });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="wrap section">
      <div className="page-title">
        <div className="eyebrow">Safe & simple</div>
        <h1>Checkout</h1>
        <p>Just a few details to complete your order.</p>
      </div>
      {!cart.length ? (
        <>
          <Empty title="Your bag is empty" />
          <Link className="btn" to="/products">
            Shop products
          </Link>
        </>
      ) : (
        <form className="checkout-grid" onSubmit={submit}>
          <div className="stack">
            <div className="panel stack">
              <div className="row between">
                <h3>01 · Delivery information</h3>
                {!user && (
                  <Link className="text-link" to="/login?next=/checkout">
                    Sign in
                  </Link>
                )}
              </div>
              {!!user?.addresses?.length && (
                <Field label="Saved address">
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value !== '')
                        setCustomer({
                          ...blank,
                          ...user.addresses[Number(e.target.value)],
                        });
                    }}
                  >
                    <option value="">Enter a new address</option>
                    {user.addresses.map((a, i) => (
                      <option key={i} value={i}>
                        {a.name} — {a.city}, {a.pin}
                      </option>
                    ))}
                  </select>
                </Field>
              )}
              <div className="form-grid">
                {[
                  ['name', 'Full name'],
                  ['phone', 'Mobile number'],
                  ['email', 'Email (optional)'],
                  ['address', 'House / street / area'],
                  ['city', 'City'],
                  ['state', 'State'],
                  ['pin', 'PIN code'],
                  ['instructions', 'Delivery notes (optional)'],
                ].map(([k, l]) => (
                  <Field
                    key={k}
                    label={l}
                    type={
                      k === 'email' ? 'email' : k === 'phone' ? 'tel' : 'text'
                    }
                    required={!['email', 'instructions'].includes(k)}
                    maxLength={300}
                    pattern={k === 'pin' ? '[0-9]{6}' : undefined}
                    value={customer[k]}
                    onChange={(e) => update(k, e.target.value)}
                  />
                ))}
              </div>
              {user && (
                <label className="row">
                  <input
                    type="checkbox"
                    checked={save}
                    onChange={(e) => setSave(e.target.checked)}
                  />{' '}
                  Save this address
                </label>
              )}
            </div>
            <div className="panel stack">
              <h3>02 · Payment method</h3>
              <div className="payment-option">
                <ShieldCheck size={24} />
                <div>
                  <b>Cash on delivery</b>
                  <p>Pay when you receive your order.</p>
                </div>
              </div>
            </div>
          </div>
          <Summary quote={quote}>
            {quote.data?.items.map((i, k) => (
              <div className="row between" key={k}>
                <small>
                  {i.name} × {i.quantity}
                </small>
                <b>{money(i.price * i.quantity)}</b>
              </div>
            ))}
            <label className="row">
              <input required type="checkbox" /> I agree to the{' '}
              <Link className="text-link" to="/policies/terms" target="_blank">
                terms and conditions
              </Link>
              .
            </label>
            {error && <div className="error-box">{error}</div>}
            <button
              className="btn"
              disabled={
                busy || !ready || quote.loading || !!quote.error || !quote.data
              }
            >
              {busy ? 'Placing order…' : 'Place order'} <ArrowRight size={18} />
            </button>
            <small>No online payment is collected.</small>
          </Summary>
        </form>
      )}
    </main>
  );
}
export function Checkout(props) {
  return (
    <div className="page-checkout">
      <CheckoutContent {...props} />
    </div>
  );
}
