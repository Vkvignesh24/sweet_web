import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ShoppingBag,
  CheckCircle,
  Trash2,
  ArrowRight,
  ShieldCheck,
  MapPin,
  LocateFixed,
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
import { INDIA_STATES } from '../../india-states.js';
function CheckoutContent() {
  const { cart, setCart, user, ready, setUser, catalog } = useShop(),
    nav = useNavigate();
  const quote = useQuote(cart);
  const [customer, setCustomer] = useState(blank),
    [save, setSave] = useState(false),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [locating, setLocating] = useState(false),
    [locationError, setLocationError] = useState('');
  const locationRequest = useRef(0);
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
  function captureLocation() {
    setLocationError('');
    if (!navigator.geolocation) {
      setLocationError('Location is unavailable. You can still enter your address manually.');
      return;
    }
    const request = ++locationRequest.current;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (request !== locationRequest.current) return;
      if (!Number.isFinite(coords.accuracy) || coords.accuracy > 100000) { setLocating(false); setLocationError('Location is too imprecise. Try again or continue manually.'); return; }
      update('location', { latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy });
      setLocating(false);
    }, (err) => {
      if (request !== locationRequest.current) return;
      setLocating(false);
      setLocationError(err.code === 1 ? 'Location permission denied. Enter your address manually or enable location permission.' : 'Could not get your location. Try again or continue with your address.');
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  }
  async function submit(e) {
    e.preventDefault();
    if (busy || locating || !ready || quote.loading || !quote.data || quote.error) return;
    setError('');
    setBusy(true);
    try {
      const signature = await fingerprint(
        JSON.stringify({
          items: cart,
          customer,
          owner: user?.id || 'guest',
        })
      );
      const payload = JSON.stringify({
        items: cart,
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
        <h1>Checkout</h1>
      </div>
      {!cart.length ? (
        <>
          <Empty title="Your cart is empty" />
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
                      locationRequest.current++;
                      setLocating(false);
                      setLocationError('');
                      if (e.target.value !== '')
                        setCustomer({
                          ...blank,
                          ...user.addresses[Number(e.target.value)],
                        });
                      else setCustomer({ ...blank, name: user.name, email: user.email });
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
              <p className="delivery-hint">Enter the recipient’s complete delivery address. Fields marked * are required.</p>
              <div className="form-grid delivery-fields">
                <Field label="Recipient name *" required maxLength={100} minLength={2} autoComplete="shipping name" value={customer.name} onChange={e => update('name', e.target.value)} />
                <Field label="Mobile number *" required type="tel" inputMode="tel" maxLength={18} pattern="(?:\+91[ ]?|91[ ]?|0)?[6-9][0-9]{9}" title="Enter a 10-digit Indian mobile number, optionally with +91" autoComplete="shipping tel" placeholder="9876543210" value={customer.phone} onChange={e => update('phone', e.target.value)} />
                <div className="delivery-wide"><Field label="Email (optional)" type="email" maxLength={254} autoComplete="email" value={customer.email} onChange={e => update('email', e.target.value)} /></div>
                <div className="delivery-wide"><Field label="House / plot / street address *" required minLength={3} maxLength={180} placeholder="12, Gandhi Street or plot / building name" autoComplete="shipping address-line1" value={customer.address} onChange={e => update('address', e.target.value)} /></div>
                <Field label="Area / village *" required minLength={2} maxLength={120} placeholder="Sellur" autoComplete="shipping address-line2" value={customer.area || ''} onChange={e => update('area', e.target.value)} />
                <Field label="City / town *" required minLength={2} maxLength={100} autoComplete="shipping address-level2" value={customer.city} onChange={e => update('city', e.target.value)} />
                <Field label="State *"><select required autoComplete="shipping address-level1" value={INDIA_STATES.includes(customer.state) ? customer.state : ''} onChange={e => update('state',e.target.value)}><option value="">Select state</option>{INDIA_STATES.map(s=><option key={s} value={s}>{s}</option>)}</select></Field>
                <Field label="PIN code *" required inputMode="numeric" pattern="[1-9][0-9]{5}" maxLength={6} autoComplete="shipping postal-code" placeholder="625001" value={customer.pin} onChange={e => update('pin', e.target.value.replace(/[^0-9]/g, ''))} />
                <div className="delivery-wide"><Field label="Landmark / delivery notes (optional)" maxLength={300} placeholder="Near a school, gate or other landmark" value={customer.instructions} onChange={e => update('instructions', e.target.value)} /></div>
              </div>
              <div className="delivery-location stack">
                <div><b><MapPin size={18} /> Share delivery location (optional)</b><p className="delivery-hint">Use GPS only when you are at the delivery address. Your written address is still required.</p></div>
                <div className="row delivery-location-actions">
                  <button type="button" className="btn outline" onClick={captureLocation} disabled={locating}><LocateFixed size={17} /> {locating ? 'Finding location…' : customer.location ? 'Update GPS location' : 'Use current location'}</button>
                  {(customer.location || locating) && <button type="button" className="text-link" onClick={() => { locationRequest.current++; setLocating(false); update('location', null); setLocationError(''); }}>Remove / stop</button>}
                </div>
                {customer.location && <div className="delivery-gps-result"><CheckCircle size={17} /><span>Location attached · approx. {Math.round(customer.location.accuracy)} m accuracy</span><a className="text-link" target="_blank" rel="noopener noreferrer" href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(customer.location.latitude + ',' + customer.location.longitude)}>View map</a></div>}
                {locationError && <p role="status" className="delivery-hint">{locationError}</p>}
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
                busy || locating || !ready || quote.loading || !!quote.error || !quote.data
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
