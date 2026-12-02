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
import './orders.css';
function OrdersContent() {
  const { user, ready } = useShop();
  const list = useLoad(
    () => (user ? api('/orders/mine') : Promise.resolve([])),
    [user?.id, ready]
  );
  const guests = readLocal('bn-guest-orders', []);
  return (
    <main className="wrap section narrow">
      <div className="page-title">
        <h1>My orders</h1>
        <p>View purchases and their current status.</p>
      </div>
      <State {...list} retry={list.reload}>
        {(list.data || []).map((o) => (
          <Link
            className="panel order-card"
            key={o._id}
            to={'/my-orders/' + o._id}
          >
            <div>
              <b>{o.number}</b>
              <p>
                {date(o.createdAt)} ·{' '}
                {o.items.reduce((n, i) => n + i.quantity, 0)} items
              </p>
              <div className="order-preview">
                {o.items.slice(0, 3).map((i, k) => (
                  <Pic key={k} src={i.image} alt={i.name} widthHint={160} />
                ))}
                <span>
                  {o.items[0]?.name}
                  {o.items.length > 1 ? ` + ${o.items.length - 1} more` : ''}
                </span>
              </div>
            </div>
            <div>
              <Status value={o.status} />
              <strong className="block">{money(o.total)}</strong>
            </div>
            <ArrowRight size={18} />
          </Link>
        ))}
        {!list.data?.length && !guests.length && (
          <Empty
            title="No orders yet"
            text={
              user
                ? 'Your orders will appear here.'
                : 'Sign in to view account orders.'
            }
          />
        )}
      </State>
      {guests.length > 0 && (
        <div className="stack">
          <h3>Guest orders on this device</h3>
          {guests.map((o) => (
            <Link
              className="panel row between"
              key={o.id}
              to={'/my-orders/' + o.id}
            >
              {o.number}
              <ArrowRight size={18} />
            </Link>
          ))}
        </div>
      )}
      {!user && (
        <Link className="btn" to="/login?next=/my-orders">
          Sign in
        </Link>
      )}
    </main>
  );
}
export function Orders(props) {
  return (
    <div className="page-orders">
      <OrdersContent {...props} />
    </div>
  );
}
