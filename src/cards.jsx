import './cards.css';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart } from 'lucide-react';
import { useShop } from './store';
import { Pic, money, Empty } from './shared';
import { productImage } from './imagery';
export const url = (p) =>
  `/${p.type === 'combo' ? 'combo' : 'product'}/${p.slug}`;
export function ProductCard({ p }) {
  const { add, toggle, wishlist, cart } = useShop();
  const [selected, setSelected] = useState('');
  const variants = (p.variants || []).filter((v) => v.active !== false);
  const v =
    variants.find((v) => String(v._id) === selected) ||
    variants.find((v) => v.price > 0 && v.stock > 0) ||
    variants.find((v) => v.price > 0) ||
    variants[0];
  const price = p.type === 'combo' ? p.price : v?.price;
  const old = p.type === 'combo' ? p.comparison : v?.regular;
  const stock = p.type === 'combo' ? p.stock : v?.stock || 0;
  const picture = productImage(p);
  const saved = wishlist.includes(p._id);
  return (
    <article className="product-card">
      <Link to={url(p)} className="product-photo">
        <Pic
          src={picture.src}
          alt={
            picture.illustrative
              ? 'Illustrative ' + (p.categoryName || 'food') + ' photograph'
              : p.name
          }
          widthHint={384}
        />
        {p.type === 'combo' ? <span className="ribbon">Combo pack</span> : null}
        {picture.illustrative && picture.src && (
          <span className="bn-illustrative">Illustrative photo</span>
        )}
      </Link>
      <button
        className={'wish ' + (saved ? 'selected' : '')}
        aria-label={
          saved
            ? `Remove ${p.name} from wishlist`
            : `Save ${p.name} to wishlist`
        }
        aria-pressed={saved}
        onClick={() => toggle(p)}
      >
        <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
      </button>
      <div className="product-body">
        <span className="tag">{p.categoryName}</span>
        <Link to={url(p)}>
          <h3>{p.name}</h3>
        </Link>
        {p.type === 'single' && variants.length > 1 ? (
          <select
            className="bn-card-size"
            aria-label={'Choose size for ' + p.name}
            value={String(v?._id || '')}
            onChange={(e) => setSelected(e.target.value)}
          >
            {variants.map((x) => (
              <option key={x._id} value={String(x._id)}>
                {x.weight}
                {!x.stock ? ' — unavailable' : ''}
              </option>
            ))}
          </select>
        ) : (
          <small>
            {p.type === 'combo'
              ? `${p.parts?.length || 0} products`
              : v?.weight || 'Size to be announced'}
          </small>
        )}
        <div className="bn-price-row">
          <strong className={'price ' + (!price ? 'price-unset' : '')}>
            {price > 0 ? money(price) : 'Price coming soon'}
          </strong>
          {price > 0 && old > price && (
            <>
              <span className="old">{money(old)}</span>
              <span className="bn-discount">
                {Math.round(((old - price) / old) * 100)}% off
              </span>
            </>
          )}
        </div>
        {price > 0 && (
          <small className={'bn-stock ' + (stock ? 'in' : 'out')}>
            {stock ? 'Available' : 'Unavailable'}
          </small>
        )}
        <button
          className="btn outline"
          disabled={!price || !stock || (!v && p.type === 'single')}
          onClick={() => add(p, v)}
        >
          <ShoppingCart size={16} />
          {price && stock ? 'Add to cart' : 'Unavailable'}
        </button>
        {cart.some(
          (i) => i.id === p._id && (p.type === 'combo' || i.variant === v?._id)
        ) && (
          <Link className="text-link" to="/cart">
            View cart
          </Link>
        )}
      </div>
    </article>
  );
}
export function ProductGrid({ items }) {
  return items.length ? (
    <div className="product-grid">
      {items.map((p) => (
        <ProductCard key={p._id} p={p} />
      ))}
    </div>
  ) : (
    <Empty
      title="No products found"
      text="Try another category or clear your filters."
    />
  );
}
