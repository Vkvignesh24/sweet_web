import React, { useState, useEffect } from 'react';
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import {
  ArrowRight,
  Heart,
  ShoppingBag,
  SlidersHorizontal,
  Search,
  Leaf,
  PackageCheck,
  ChevronRight,
} from 'lucide-react';
import { useShop } from '../../store';
import { Pic, money, State, Empty, api, useLoad, Field } from '../../shared';
import { ProductGrid, url } from '../../cards';
import { editorial, categoryImage, categoryLabel } from '../../imagery';
import './products.css';
function ListingContent({ mode = 'all' }) {
  const navigate = useNavigate();
  const { catalog, data, all } = useShop(),
    { slug } = useParams(),
    [params, setParams] = useSearchParams();
  const [show, setShow] = useState(false),
    [limit, setLimit] = useState(12);
  const search = params.get('q') || '',
    cat = params.get('category') || '',
    type = mode === 'combo' ? 'combo' : params.get('type') || 'all',
    sort = params.get('sort') || 'featured',
    max = params.get('max') || '',
    stock = params.get('stock') === '1';
  const set = (k, v) => {
    const p = new URLSearchParams(params);
    v ? p.set(k, v) : p.delete(k);
    setParams(p, { replace: true });
    setLimit(12);
  };
  const category = data.categories.find((c) => c.slug === slug);
  let items = all.filter(
    (p) =>
      (type === 'all' || p.type === type) &&
      (!slug || String(p.category) === String(category?._id)) &&
      (!cat || String(p.category) === cat) &&
      (!search ||
        `${p.name} ${p.categoryName} ${p.short || ''}`
          .toLowerCase()
          .includes(search.toLowerCase())) &&
      (!max || (p.price > 0 && p.price <= Number(max) * 100)) &&
      (!stock || p.stock > 0) &&
      (mode !== 'best' || p.bestSeller)
  );
  if (sort === 'low')
    items.sort((a, b) => (a.price || Infinity) - (b.price || Infinity));
  if (sort === 'high') items.sort((a, b) => b.price - a.price);
  if (sort === 'new')
    items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  if (sort === 'featured')
    items.sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  return (
    <main className="wrap section">
      <div className="crumb">
        <Link to="/">Home</Link> /{' '}
        {category?.name || (mode === 'combo' ? 'Combo packs' : 'Shop')}
      </div>
      <div className="bn-shop-banner">
        <div>
          <h1>
            {category?.name ||
              (mode === 'combo'
                ? 'Combo Packs'
                : mode === 'best'
                  ? 'Best Sellers'
                  : 'Our Products')}
          </h1>
          <p>
            {mode === 'combo'
              ? 'Thoughtfully combined favourites, all in one pack.'
              : 'Explore traditional flour mixes, laddus, ready-mix podis and homemade masalas.'}
          </p>
        </div>
        <Pic
          src={category ? categoryImage(category) : editorial.flour}
          alt="Illustrative food collection"
          loading="eager"
          widthHint={764}
          sizes="(max-width: 760px) 90vw, 35vw"
        />
      </div>
      <div className="listing-tools">
        <div className="search-field">
          <Search size={19} />
          <input
            aria-label="Search products"
            placeholder="Search products…"
            value={search}
            onChange={(e) => set('q', e.target.value)}
          />
        </div>
        <button
          className="btn outline mobile-filter"
          aria-expanded={show}
          onClick={() => setShow(!show)}
        >
          <SlidersHorizontal size={17} /> Filters
        </button>
        <select
          aria-label="Sort products"
          value={sort}
          onChange={(e) => set('sort', e.target.value)}
        >
          <option value="featured">Featured</option>
          <option value="new">Newest</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
      </div>
      <div className="bn-shop-tabs" aria-label="Product categories">
        {mode === 'all' && (
          <Link className={!cat && !slug ? 'on' : ''} to="/products">
            All Products
          </Link>
        )}
        {mode === 'all' &&
          data.categories.map((c) => (
            <Link
              key={c._id}
              className={slug === c.slug || cat === String(c._id) ? 'on' : ''}
              to={'/category/' + c.slug}
            >
              {categoryLabel(c)}
            </Link>
          ))}
      </div>
      <div className="listing-layout">
        <aside className={'filters ' + (show ? 'open' : '')}>
          <div className="row between">
            <h3>Filters</h3>
            <button
              className="link-button"
              onClick={() => {
                if (slug) navigate('/products');
                else setParams({});
                setLimit(12);
              }}
            >
              Clear
            </button>
          </div>
          <div className="stack">
            <h4>Categories</h4>
            {slug ? (
              <Link className="filter-choice" to="/products">
                All categories
              </Link>
            ) : (
              <button
                className={'filter-choice ' + (!cat ? 'on' : '')}
                onClick={() => set('category', '')}
              >
                All categories
              </button>
            )}
            {data.categories.map((c) =>
              slug ? (
                <Link
                  key={c._id}
                  className={'filter-choice ' + (slug === c.slug ? 'on' : '')}
                  to={'/category/' + c.slug}
                >
                  {categoryLabel(c)}
                </Link>
              ) : (
                <button
                  key={c._id}
                  className={'filter-choice ' + (cat === c._id ? 'on' : '')}
                  onClick={() => set('category', c._id)}
                >
                  {categoryLabel(c)}
                </button>
              )
            )}
          </div>
          {mode !== 'combo' && (
            <Field label="Product type">
              <select
                value={type}
                onChange={(e) => set('type', e.target.value)}
              >
                <option value="all">All products</option>
                <option value="single">Single products</option>
                <option value="combo">Combo packs</option>
              </select>
            </Field>
          )}
          <Field
            label="Maximum price (₹)"
            type="number"
            min="0"
            placeholder="Any price"
            value={max}
            onChange={(e) => set('max', e.target.value)}
          />
          <label className="row">
            <input
              type="checkbox"
              checked={stock}
              onChange={(e) => set('stock', e.target.checked ? '1' : '')}
            />{' '}
            In stock only
          </label>
          <button className="btn mobile-filter" onClick={() => setShow(false)}>
            Show products
          </button>
        </aside>
        <div>
          <p className="result-count">
            Showing {Math.min(limit, items.length)} of {items.length} products
          </p>
          <State {...catalog} retry={catalog.reload}>
            <ProductGrid items={items.slice(0, limit)} />
            {items.length > limit && (
              <button
                className="btn outline loadmore"
                onClick={() => setLimit((n) => n + 12)}
              >
                Load more
              </button>
            )}
          </State>
        </div>
      </div>
    </main>
  );
}
export function Listing(props) {
  return (
    <div className="page-products">
      <ListingContent {...props} />
    </div>
  );
}
