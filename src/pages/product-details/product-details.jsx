import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  Star,
  Leaf,
  Wallet,
  PackageCheck,
} from 'lucide-react';
import { useShop } from '../../store';
import { Pic, money, State, Empty, api, useLoad, Field } from '../../shared';
import { ProductGrid } from '../../cards';
import { productImage, realImage } from '../../imagery';
import './product-details.css';

function Gallery({ product }) {
  const [index, setIndex] = useState(0);
  const photos = product.images?.filter(realImage) || [];
  const picture = productImage(product);
  return (
    <figure className={'item-gallery ' + (photos.length > 1 ? 'multiple' : '')}>
      {photos.length > 1 && (
        <div className="gallery-rail" aria-label="Product photographs">
          {photos.map((src, i) => (
            <button
              key={src + i}
              aria-label={'Show photograph ' + (i + 1)}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            >
              <Pic src={src} alt="" widthHint={140} />
            </button>
          ))}
        </div>
      )}
      <div>
        <Pic
          className="main-photo"
          src={photos[index] || picture.src}
          alt={
            picture.illustrative
              ? 'Illustrative serving photograph for ' + product.name
              : product.name
          }
          loading="eager"
          widthHint={960}
          sizes="(max-width: 700px) 95vw, 43vw"
        />
        {picture.illustrative && (
          <figcaption>Illustrative serving photograph</figcaption>
        )}
      </div>
    </figure>
  );
}

function Reviews({ product, load }) {
  const { user } = useShop();
  const [feedback, setFeedback] = useState(''),
    [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setFeedback('');
    try {
      await api('/reviews', {
        method: 'POST',
        body: {
          item: product._id,
          rating: Number(data.get('rating')),
          comment: data.get('comment'),
        },
      });
      form.reset();
      setFeedback('Thank you. Your review has been submitted for moderation.');
    } catch (error) {
      setFeedback(error.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <State {...load} retry={load.reload}>
        {load.data?.items.length ? (
          <div className="review-list">
            {load.data.items.map((r) => (
              <article key={r._id}>
                <b>{r.name}</b>
                <span className="item-rating">
                  <Star size={15} />
                  {r.rating} / 5
                </span>
                <p>{r.comment}</p>
              </article>
            ))}
          </div>
        ) : (
          <p>No customer reviews yet.</p>
        )}
      </State>
      {user && (
        <form className="stack review-form" onSubmit={submit}>
          <h3>Review a delivered purchase</h3>
          <Field label="Rating">
            <select name="rating">
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </Field>
          <Field label="Your review">
            <textarea name="comment" required maxLength={1500} />
          </Field>
          <button className="btn" disabled={busy}>
            {busy ? 'Submitting…' : 'Submit review'}
          </button>
          {feedback && <p role="status">{feedback}</p>}
        </form>
      )}
    </>
  );
}
function ProductNotes({ product: p, reviews, section, setSection }) {
  const tabs = [
    ['description', 'Description'],
    ['ingredients', 'Ingredients & nutrition'],
    ['storage', 'Storage & shelf life'],
    ['reviews', 'Reviews'],
  ];
  const fields =
    section === 'ingredients'
      ? [
          ['Ingredients', p.ingredients],
          ['Nutrition', p.nutrition],
          ['Allergens', p.allergens],
          ['Food label', p.label],
        ]
      : [
          ['Storage', p.storage],
          ['Shelf life', p.shelfLife],
        ];
  return (
    <section
      className="item-notes"
      id="product-information"
      aria-label="Product information"
    >
      <div className="note-nav" aria-label="Information sections">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            aria-pressed={section === id}
            onClick={() => setSection(id)}
          >
            {label}
            {id === 'reviews' && reviews.data?.total > 0
              ? ' (' + reviews.data.total + ')'
              : ''}
          </button>
        ))}
      </div>
      <div className="note-content" key={section}>
        {section === 'description' ? (
          <p>
            {p.description ||
              p.short ||
              'Contact the store for more details about this product.'}
          </p>
        ) : section === 'reviews' ? (
          <Reviews product={p} load={reviews} />
        ) : fields.some(([, v]) => v) ? (
          <dl>
            {fields
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <React.Fragment key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </React.Fragment>
              ))}
          </dl>
        ) : (
          <p>
            Contact the store for{' '}
            {section === 'storage'
              ? 'storage and shelf-life'
              : 'ingredient and allergen'}{' '}
            details. <Link to="/contact">Ask about this product</Link>
          </p>
        )}
      </div>
    </section>
  );
}
function ProductView({ p }) {
  const { all, add, toggle, wishlist } = useShop();
  const nav = useNavigate();
  const [chosen, setChosen] = useState(''),
    [qty, setQty] = useState(1),
    [section, setSection] = useState('description');
  const reviews = useLoad(
    () => api('/products/' + encodeURIComponent(p._id) + '/reviews'),
    [p._id]
  );
  const combo = p.type === 'combo',
    variants = (p.variants || []).filter((v) => v.active !== false);
  const v =
    variants.find((v) => v._id === chosen) ||
    variants.find((v) => v.price > 0 && v.stock > 0) ||
    variants.find((v) => v.price > 0) ||
    variants[0];
  const price = combo ? p.price : v?.price,
    old = combo ? p.comparison : v?.regular,
    stock = combo ? p.stock : v?.stock || 0;
  const saved = wishlist.includes(p._id),
    canBuy = price > 0 && qty <= stock;
  const related = all
    .filter((x) => x._id !== p._id && x.type === p.type)
    .sort(
      (a, b) =>
        Number(b.category === p.category) - Number(a.category === p.category)
    )
    .slice(0, 4);
  return (
    <>
      <div className="crumb">
        <Link to="/">Home</Link> /{' '}
        <Link to={combo ? '/combos' : '/products'}>
          {combo ? 'Combo packs' : 'Products'}
        </Link>{' '}
        / {p.name}
      </div>
      <div className="detail-grid">
        <Gallery product={p} />
        <div className="item-purchase">
          <div className="row between">
            <span className="item-category">{p.categoryName}</span>
            <button
              className="icon-btn item-wish"
              aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
              aria-pressed={saved}
              onClick={() => toggle(p)}
            >
              <Heart size={19} fill={saved ? 'currentColor' : 'none'} />
            </button>
          </div>
          <h1>{p.name}</h1>
          {reviews.data?.total > 0 && (
            <a
              className="item-rating"
              href="#product-information"
              onClick={() => setSection('reviews')}
            >
              <Star size={15} />
              {reviews.data.average.toFixed(1)} · {reviews.data.total} reviews
            </a>
          )}
          {p.short && <p>{p.short}</p>}
          <div className="item-price">
            <strong>{price > 0 ? money(price) : 'Price coming soon'}</strong>
            {price > 0 && old > price && (
              <>
                <del>{money(old)}</del>
                <span className="bn-discount">
                  {Math.round((100 * (old - price)) / old)}% off
                </span>
              </>
            )}
          </div>
          {!combo && variants.length > 0 && (
            <fieldset className="pack-picker">
              <legend>Pack size</legend>
              {variants.map((x) => (
                <button
                  key={x._id}
                  aria-pressed={x._id === v?._id}
                  onClick={() => {
                    setChosen(x._id);
                    setQty(1);
                  }}
                >
                  {x.weight}
                  <small>
                    {x.price > 0 ? money(x.price) : 'Price pending'}
                  </small>
                </button>
              ))}
            </fieldset>
          )}
          {combo && (
            <div className="bundle-parts">
              <h3>What's inside</h3>
              {p.parts.map((x) => (
                <div className="row between" key={x.variant}>
                  <span>
                    {x.name}
                    {x.allergens && <small> · Allergens: {x.allergens}</small>}
                  </span>
                  <b>
                    {x.weight} × {x.quantity}
                  </b>
                </div>
              ))}
            </div>
          )}
          <small className="availability">
            {!price
              ? 'Pricing to be confirmed'
              : stock > 0
                ? stock + ' available'
                : 'Currently out of stock'}
          </small>
          <div className="item-actions">
            <div className="qty">
              <button
                disabled={qty <= 1}
                aria-label="Decrease quantity"
                onClick={() => setQty((n) => n - 1)}
              >
                −
              </button>
              <span aria-live="polite">{qty}</span>
              <button
                disabled={qty >= Math.min(100, stock)}
                aria-label="Increase quantity"
                onClick={() => setQty((n) => n + 1)}
              >
                +
              </button>
            </div>
            <button
              className="btn"
              disabled={!canBuy}
              onClick={() => add(p, v, qty)}
            >
              <ShoppingBag size={17} /> Add to cart
            </button>
          </div>
          <button
            className="btn outline item-buy"
            disabled={!canBuy}
            onClick={() => {
              if (add(p, v, qty)) nav('/checkout');
            }}
          >
            Buy now
          </button>
        </div>
      </div>
      <ul className="item-benefits">
        {[
          [Leaf, 'Traditional pantry'],
          [PackageCheck, combo ? 'Curated combo' : 'Choice of packs'],
          [Wallet, 'Cash on delivery'],
        ].map(([Icon, label]) => (
          <li key={label}>
            <Icon size={21} />
            {label}
          </li>
        ))}
      </ul>
      <ProductNotes
        product={p}
        reviews={reviews}
        section={section}
        setSection={setSection}
      />
      {!!related.length && (
        <section className="related-products">
          <h2>You may also like</h2>
          <ProductGrid items={related} />
        </section>
      )}
    </>
  );
}
export function Details({ type }) {
  const { slug } = useParams(),
    { catalog, all } = useShop();
  const product = all.find((p) => p.type === type && p.slug === slug);
  return (
    <div className="page-product-details">
      <main className="wrap section">
        <State {...catalog} retry={catalog.reload}>
          {product ? (
            <ProductView key={product._id} p={product} />
          ) : (
            <Empty
              title="Product unavailable"
              text="Browse our current collection."
            />
          )}
        </State>
      </main>
    </div>
  );
}
