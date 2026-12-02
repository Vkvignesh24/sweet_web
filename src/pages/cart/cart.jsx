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
import { same, useQuote, Summary } from '../../checkout.jsx';
import './cart.css';
import { productImage } from '../../imagery';
function CartContent() {
  const { cart, all, update, catalog } = useShop();
  const [code, setCode] = useState(''),
    [coupon, setCoupon] = useState(
      () => sessionStorage.getItem('bn-coupon') || ''
    );
  const quote = useQuote(cart, coupon);
  return (
    <main className="wrap section">
      <div className="page-title">
        <div className="eyebrow">Your selections</div>
        <h1>Shopping bag</h1>
        <p>{cart.reduce((n, i) => n + i.quantity, 0)} items in your bag</p>
      </div>
      {!cart.length ? (
        <>
          <Empty
            title="Your bag is empty"
            text="Find your favourites and add them to your bag."
          />
          <div className="center">
            <Link className="btn" to="/products">
              Explore products <ArrowRight size={18} />
            </Link>
          </div>
        </>
      ) : (
        <div className="checkout-grid">
          <div className="panel stack">
            <State {...catalog}>
              {cart.map((i, index) => {
                const p = all.find((p) => p._id === i.id && p.type === i.type),
                  v = p?.variants?.find((v) => v._id === i.variant);
                const line = quote.data?.items.find((x) => same(x, i));
                return (
                  <div className="cart-line" key={index}>
                    <Pic
                      src={productImage(p).src}
                      alt={p?.name || 'Unavailable item'}
                    />
                    <div className="stack compact">
                      {p ? (
                        <Link to={url(p)}>
                          <h3>{p.name}</h3>
                        </Link>
                      ) : (
                        <b>Unavailable item</b>
                      )}
                      <small>
                        {i.type === 'combo'
                          ? `${p?.parts?.length || 0} product variants`
                          : v?.weight}
                      </small>
                      {i.type === 'combo' &&
                        p?.parts?.map((x) => (
                          <small key={x.variant}>
                            {x.name} · {x.weight} × {x.quantity}
                          </small>
                        ))}
                      <div className="qty">
                        <button
                          aria-label="Decrease quantity"
                          onClick={() => update(i, i.quantity - 1)}
                        >
                          −
                        </button>
                        <span>{i.quantity}</span>
                        <button
                          aria-label="Increase quantity"
                          disabled={
                            i.quantity >=
                            Math.min(
                              100,
                              i.type === 'combo' ? p?.stock || 0 : v?.stock || 0
                            )
                          }
                          onClick={() => update(i, i.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div className="line-end">
                      <b>
                        {money(
                          (line?.price ??
                            (i.type === 'combo' ? p?.price : v?.price) ??
                            0) * i.quantity
                        )}
                      </b>
                      <button
                        className="icon-btn"
                        onClick={() => update(i, 0)}
                        aria-label="Remove item"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </State>
          </div>
          <Summary quote={quote}>
            <form
              className="row coupon-form"
              onSubmit={(e) => {
                e.preventDefault();
                setCoupon(code.trim());
                sessionStorage.setItem('bn-coupon', code.trim());
              }}
            >
              <input
                aria-label="Coupon code"
                placeholder="Coupon code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
              <button className="btn outline">Apply</button>
            </form>
            {coupon && (
              <button
                className="link-button"
                onClick={() => {
                  setCoupon('');
                  sessionStorage.removeItem('bn-coupon');
                }}
              >
                Remove coupon {coupon}
              </button>
            )}
            <Link
              className={
                'btn ' +
                (!quote.data || quote.error || quote.loading ? 'disabled' : '')
              }
              aria-disabled={!quote.data || !!quote.error || quote.loading}
              to={
                quote.data && !quote.error && !quote.loading
                  ? '/checkout'
                  : '/cart'
              }
            >
              Proceed to checkout <ArrowRight size={18} />
            </Link>
            <Link className="text-link" to="/products">
              Continue shopping
            </Link>
          </Summary>
        </div>
      )}
    </main>
  );
}
export function Cart(props) {
  return (
    <div className="page-cart">
      <CartContent {...props} />
    </div>
  );
}
