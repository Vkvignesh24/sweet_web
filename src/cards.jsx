import './cards.css';
import './ui-polish.css';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart } from 'lucide-react';
import { useShop } from './store';
import { Pic, money, Empty } from './shared';
import { productImage, fallbackProductImage, shortCategoryLabel } from './imagery';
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
  const inCart = cart.some(i => String(i.id) === String(p._id) && (p.type === 'combo' || String(i.variant) === String(v?._id)));
  const [failedImage, setFailedImage] = useState('');
  const display = failedImage === picture.src ? fallbackProductImage(p) : picture;
  return (
    <article className="product-card">
      <Link to={url(p)} className="product-photo">
        <Pic
          src={display.src}
          alt={
            display.illustrative
              ? 'Illustrative ' + (p.categoryName || 'food') + ' photograph'
              : p.name
          }
          widthHint={640}
          sizes="(max-width: 600px) 50vw, (max-width: 1050px) 45vw, 360px"
          onError={e => { if (display.src && display.src !== fallbackProductImage(p).src) setFailedImage(picture.src); else { const img=e.currentTarget; img.removeAttribute('srcset'); if (!img.src.endsWith('/image-placeholder.svg')) img.src='/image-placeholder.svg'; } }}
        />
        {p.type === 'combo' ? <span className="ribbon">Combo pack</span> : null}
        {display.illustrative && display.src && (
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
        <span className="tag">{shortCategoryLabel(p.categoryName)}</span>
        <Link to={url(p)}>
          <h3>{p.name}</h3>
        </Link>
        <div className="card-pack">{p.type === 'single' && variants.length > 1 ? (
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
        </div>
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
        <small className={'bn-stock ' + (price > 0 && stock ? 'in' : 'out')}>
          {price > 0 && stock ? 'Available' : 'Unavailable'}
        </small>
        {inCart ? <Link className="btn outline in-cart" to="/cart"><ShoppingCart size={16} /> View cart</Link> : <button
          className="btn outline"
          disabled={!price || !stock || (!v && p.type === 'single')}
          onClick={() => add(p, v)}
        >
          <ShoppingCart size={16} />
          {price && stock ? 'Add to cart' : 'Unavailable'}
        </button>}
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
