import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ArrowRight } from 'lucide-react';
import { useShop } from '../../store';
import { Pic, money, State, Empty } from '../../shared';
import { url } from '../../cards';
import { same, useQuote, Summary } from '../../checkout.jsx';
import './cart.css';
import { productImage } from '../../imagery';
function CartContent() {
  const { cart, all, update, catalog } = useShop();
  const quote = useQuote(cart);
  const count = cart.reduce((n, i) => n + i.quantity, 0);
  return (
    <main className="wrap section">
      <div className="page-title">
        <h1>Your cart</h1>
        <p>
          {count} {count === 1 ? 'item' : 'items'}
        </p>
      </div>
      {!cart.length ? (
        <>
          <Empty
            title="Your cart is empty"
            text="Find your favourites and add them to your cart."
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
            <State {...catalog} retry={catalog.reload}>
              {cart.map((i) => {
                const p = all.find((p) => p._id === i.id && p.type === i.type),
                  v = p?.variants?.find((v) => v._id === i.variant);
                const line = quote.data?.items.find((x) => same(x, i));
                return (
                  <div
                    className="cart-line"
                    key={[i.type, i.id, i.variant].join(':')}
                  >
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
                          ? `${p?.parts?.length || 0} products`
                          : v?.weight}
                      </small>
                      <div className="qty">
                        <button
                          aria-label="Decrease quantity"
                          disabled={i.quantity <= 1}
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
              Checkout <ArrowRight size={18} />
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
