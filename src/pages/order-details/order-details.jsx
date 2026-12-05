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
import './order-details.css';
function OrderViewContent({ success = false }) {
  const { id } = useParams();
  const { ready } = useShop();
  const guest = readLocal('bn-guest-orders', []).find((x) => x.id === id);
  const result = useLoad(
    () =>
      ready
        ? api('/orders/' + id, {
            headers: guest ? { 'X-Guest-Secret': guest.secret } : {},
          })
        : Promise.resolve(null),
    [id, ready]
  );
  const o = result.data;
  return (
    <main className="wrap section narrow">
      <State {...result} retry={result.reload}>
        {o && (
          <>
            <div className="page-title center">
              {success && <CheckCircle size={50} color="#6a906b" />}
              <h1>{success ? 'Thank you for your order!' : 'Order details'}</h1>
              <p>
                {success
                  ? 'Your order has been received. We will confirm it shortly.'
                  : o.number}
              </p>
            </div>
            <div className="panel stack">
              <div className="row between">
                <div>
                  <small>Order number</small>
                  <h3>{o.number}</h3>
                  <small>{date(o.createdAt)}</small>
                </div>
                <Status value={o.status} />
              </div>
              <div
                className="bn-order-progress"
                aria-label="Current order status"
              >
                {o.status === 'CANCELLED' ? (
                  <p>Order cancelled</p>
                ) : (
                  ['PLACED', 'CONFIRMED', 'DELIVERED'].map((step, i) => (
                    <div
                      key={step}
                      className={
                        i <=
                        ['PLACED', 'CONFIRMED', 'DELIVERED'].indexOf(o.status)
                          ? 'complete'
                          : ''
                      }
                    >
                      <span>{i + 1}</span>
                      <b>{step[0] + step.slice(1).toLowerCase()}</b>
                    </div>
                  ))
                )}
              </div>
              <hr />
              {o.items.map((i, k) => (
                <div className="cart-line" key={k}>
                  <Pic src={i.image} alt={i.name} />
                  <div>
                    <b>{i.name}</b>
                    <p>
                      {i.weight || 'Combo pack'} · Quantity {i.quantity}
                    </p>
                    <small>{money(i.price)} per pack</small>
                    {i.parts?.map((p) => (
                      <small className="block" key={p.variant}>
                        {p.name} · {p.weight} × {p.quantity * i.quantity} total
                        ({p.quantity} per pack)
                      </small>
                    ))}
                  </div>
                  <b>{money(i.price * i.quantity)}</b>
                </div>
              ))}
              <div className="order-totals stack">
                <div className="row between">
                  <span>Subtotal</span>
                  <b>{money(o.subtotal)}</b>
                </div>
                {o.discount > 0 && (
                  <div className="row between">
                    <span>Discount</span>
                    <b>− {money(o.discount)}</b>
                  </div>
                )}
                <div className="row between">
                  <span>Delivery charge</span>
                  <b>{money(o.shipping)}</b>
                </div>
                <div className="row between">
                  <b>Total</b>
                  <strong className="price">{money(o.total)}</strong>
                </div>
              </div>
              <div className="row between">
                <span>Payment · Cash on delivery</span>
                <Status value={o.paymentStatus} />
              </div>
              <hr />
              <h3>Delivery address</h3>
              <p>
                {o.customer.name}
                <br />
                {[o.customer.address, o.customer.area, o.customer.city, o.customer.state, o.customer.pin].filter(Boolean).join(', ')}
                <br />
                {o.customer.phone}
                {o.customer.email && (
                  <>
                    <br />
                    {o.customer.email}
                  </>
                )}
                {o.customer.instructions && (
                  <>
                    <br />
                    Instructions: {o.customer.instructions}
                  </>
                )}
              </p>
              <div className="row">
                <button className="btn outline" onClick={() => window.print()}>
                  Print receipt
                </button>
                <Link className="btn" to="/products">
                  Continue shopping
                </Link>
                <button className="btn outline" onClick={result.reload}>
                  Refresh status
                </button>
              </div>
              {guest && (
                <small>
                  Guest order access is saved privately in this browser. Keep
                  this browser data to view the order again.
                </small>
              )}
            </div>
          </>
        )}
      </State>
    </main>
  );
}
export function OrderView(props) {
  return (
    <div className="page-order-details">
      <OrderViewContent {...props} />
    </div>
  );
}
