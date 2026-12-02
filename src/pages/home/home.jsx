import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Leaf,
  PackageCheck,
  ShoppingBag,
  ChevronRight,
  Heart,
  ShieldCheck,
  House,
  Utensils,
  ChevronLeft,
} from 'lucide-react';
import { useShop } from '../../store';
import { Pic, State, Empty } from '../../shared';
import { ProductGrid } from '../../cards';
import {
  editorial,
  categoryTile,
  categoryLabel,
  realImage,
} from '../../imagery';
import { Reveal, ScrollProgress } from './home-interactions.jsx';
import './home.css';
import './pantry.css';
import { Hero } from './hero';
function Heading({ first, accent, to, label }) {
  return (
    <div className="bn-section-heading">
      <div>
        <Leaf size={21} />
        <h2>
          {first} <em>{accent}</em>
        </h2>
      </div>
      {to && (
        <Link className="text-link" to={to}>
          {label}
          <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}
function Categories({ catalog, categories, all }) {
  return (
    <Reveal className="wrap bn-categories bn-section">
      <Heading
        first="Shop by"
        accent="Category"
        to="/products"
        label="View all products"
      />
      <State {...catalog} retry={catalog.reload}>
        {categories.length ? (
          <div className="bn-bento">
            {categories.map((c) => (
              <Link
                key={c._id}
                className={'bn-category bn-cat-' + c.slug}
                to={'/category/' + c.slug}
              >
                <Pic
                  src={categoryTile(c)}
                  alt=""
                  widthHint={384}
                  sizes="(max-width: 600px) 45vw, 240px"
                />
                <div>
                  <strong>{categoryLabel(c)}</strong>
                  <small>
                    {
                      all.filter((p) => String(p.category) === String(c._id))
                        .length
                    }{' '}
                    products
                  </small>
                  <span className="bn-category-arrow">
                    <ArrowRight size={18} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <Empty
            title="Our collection is coming soon"
            text="Browse our store again soon."
          />
        )}
      </State>
    </Reveal>
  );
}
function Story({ s }) {
  return (
    <Reveal className="bn-story">
      <div className="wrap bn-story-inner">
        <div className="bn-story-photo">
          <Pic
            src={realImage(s.storyImage) ? s.storyImage : editorial.kitchen}
            alt="Illustrative scene of traditional food preparation"
            widthHint={764}
            sizes="(max-width: 760px) 95vw, 40vw"
          />
        </div>
        <div className="bn-story-copy">
          <span className="bn-kicker">
            <Leaf size={16} /> Our promise
          </span>
          <h2>{s.storyTitle || 'The Barathi Nutrition promise'}</h2>
          <p>
            {s.storyText ||
              'We celebrate familiar flavours and traditional food, with everyday favourites and thoughtfully combined packs.'}
          </p>
          <div className="bn-story-values">
            {[
              [Leaf, 'Traditional recipes'],
              [Heart, 'Everyday favourites'],
              [Utensils, 'Homestyle flavours'],
              [ShieldCheck, 'Simple shopping'],
            ].map(([Icon, label]) => (
              <span key={label}>
                <i>
                  <Icon size={23} />
                </i>
                {label}
              </span>
            ))}
          </div>
          <Link className="text-link" to="/about">
            Discover our story <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </Reveal>
  );
}
function Products({ all, catalog, categories }) {
  const [filter, setFilter] = useState('all');
  const best = all.filter((p) => p.bestSeller);
  const pool =
    filter === 'all'
      ? best.length
        ? best
        : all
      : all.filter((p) => String(p.category) === filter);
  return (
    <Reveal className="wrap bn-section bn-featured">
      <Heading
        first={best.length ? 'Our Best' : 'Discover Our'}
        accent={best.length ? 'Sellers' : 'Products'}
        to={best.length ? '/best-sellers' : '/products'}
        label="View collection"
      />
      <div className="bn-tabs" aria-label="Filter featured products">
        {[{ _id: 'all', name: 'All favourites' }, ...categories].map((c) => (
          <button
            key={c._id}
            type="button"
            aria-pressed={filter === String(c._id)}
            onClick={() => setFilter(String(c._id))}
          >
            {categoryLabel(c)}
          </button>
        ))}
      </div>
      <State {...catalog} retry={catalog.reload}>
        <div className="bn-filter-result" key={filter}>
          <ProductGrid items={pool.slice(0, 4)} />
        </div>
      </State>
      <div className="bn-center">
        <Link className="btn outline" to="/products">
          Explore all products <ArrowRight size={17} />
        </Link>
      </div>
    </Reveal>
  );
}
function Combos({ s, data }) {
  return (
    <Reveal className="wrap bn-section bn-last">
      <div className="bn-combo-banner">
        <div>
          <span className="bn-kicker">
            <ShoppingBag size={16} /> BETTER TOGETHER
          </span>
          <h2>
            Everyday favourites.
            <br />
            <em>One thoughtful pack.</em>
          </h2>
          <p>
            Discover single products and curated combinations for your home.
          </p>
          <Link className="btn bn-primary" to="/combos">
            Explore combo packs <ArrowRight size={17} />
          </Link>
        </div>
        <Pic
          src={
            realImage(data.combos[0]?.images?.[0])
              ? data.combos[0].images[0]
              : editorial.collection
          }
          alt="Illustrative food collection"
          widthHint={764}
          sizes="(max-width: 760px) 95vw, 45vw"
        />
      </div>
      {data.combos.length > 0 && (
        <div className="bn-combo-grid">
          <ProductGrid items={data.combos.slice(0, 4)} />
        </div>
      )}
      <div className="bn-faq">
        <div>
          <span className="eyebrow">Here to help</span>
          <h2>Good to know.</h2>
          <p>Simple shopping, from our store to your home.</p>
          <Link className="text-link" to="/contact">
            Get in touch <ArrowRight size={16} />
          </Link>
        </div>
        <div>
          {(Array.isArray(s.faq) ? s.faq : []).map((f, i) => (
            <details key={i}>
              <summary>{f.question}</summary>
              <p>{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </Reveal>
  );
}
export function Home() {
  const { settings, catalog, data, all } = useShop();
  const s = settings.data || {};
  const categories = data.categories.filter(
    (c) => c.home || c.slug === 'combo-packs'
  );
  return (
    <main className="home-page page-home">
      <ScrollProgress />
      <Hero settings={s} categories={data.categories} />
      <Categories catalog={catalog} categories={categories} all={all} />
      <Story s={s} />
      <Products all={all} catalog={catalog} categories={categories} />
      <Combos s={s} data={data} />
    </main>
  );
}
