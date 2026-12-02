import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ShoppingBag,
  CheckCircle,
  Trash2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { useShop } from './store';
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
} from './shared';
import { url } from './cards';
export const randomId = () => {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64;
  b[8] = (b[8] & 63) | 128;
  return [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
};
export async function fingerprint(value) {
  const bytes = new TextEncoder().encode(value);
  if (crypto.subtle)
    return Array.from(
      new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
    )
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('');
  return null;
}
export const same = (a, b) =>
  a.id === b.id && a.type === b.type && (a.variant || '') === (b.variant || '');
export function useQuote(cart, coupon) {
  const requestKey = JSON.stringify([cart, coupon]);
  const result = useLoad(
    async () => ({
      requestKey,
      quote: cart.length
        ? await api('/quote', { method: 'POST', body: { items: cart, coupon } })
        : null,
    }),
    [requestKey]
  );
  const matches = result.data?.requestKey === requestKey;
  return {
    ...result,
    data: matches ? result.data.quote : null,
    loading: result.loading || (!matches && !result.error),
  };
}
export function Summary({ quote, children }) {
  const q = quote.data;
  return (
    <div className="panel stack summary">
      <h3>Order summary</h3>
      <State {...quote} retry={quote.reload}>
        {q && (
          <>
            <div className="row between">
              <span>Subtotal</span>
              <b>{money(q.subtotal)}</b>
            </div>
            <div className="row between">
              <span>Discount</span>
              <b>− {money(q.discount)}</b>
            </div>
            <div className="row between">
              <span>Delivery</span>
              <b>{q.shipping ? money(q.shipping) : 'Free'}</b>
            </div>
            <hr />
            <div className="row between">
              <b>Total</b>
              <strong className="price big">{money(q.total)}</strong>
            </div>
            <small>
              Final prices are verified by the store before placing the order.
            </small>
          </>
        )}
      </State>
      {children}
    </div>
  );
}
export const blank = {
  name: '',
  phone: '',
  email: '',
  address: '',
  city: '',
  state: 'Tamil Nadu',
  pin: '',
  instructions: '',
};
