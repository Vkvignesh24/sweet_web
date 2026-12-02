import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Leaf,
  House,
  PackageCheck,
  Wallet,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Pic } from '../../shared';
import { editorial, realImage } from '../../imagery';

const slides = [
  {
    title: 'Traditional taste.',
    accent: 'goodness.',
    collection: 'Our pantry',
    to: '/products',
    action: 'Shop products',
    alt: 'Ghee, nuts, barfi and dry fruit laddus in warm afternoon light',
  },
  {
    title: 'From grain',
    accent: 'to breakfast.',
    collection: 'Flour mixes',
    image: editorial.flour,
    to: '/category/instant-flour-mix',
    action: 'Shop flour mixes',
    copy: 'Find a flour mix for your morning dosa, puttu or kanji.',
  },
  {
    title: 'A little something',
    accent: 'sweet.',
    collection: 'Laddus',
    image: editorial.laddu,
    to: '/category/laddus',
    action: 'Shop laddus',
    copy: 'Explore the laddu collection, from roasted peanut to dry fruit.',
  },
];
const values = [
  [Leaf, 'Traditional recipes'],
  [House, 'Homestyle flavours'],
  [PackageCheck, 'Combo packs'],
  [Wallet, 'Cash on delivery'],
];

export function Hero({ settings, categories }) {
  const [index, setIndex] = useState(0);
  const custom = realImage(settings.heroImage);
  const available = custom
    ? slides.slice(0, 1)
    : slides.filter(
        (s, i) => !i || categories.some((c) => s.to.endsWith('/' + c.slug))
      );
  const current = index < available.length ? index : 0;
  const slide = available[current];
  const heroTitle =
    settings.heroTitle &&
    settings.heroTitle !== 'Traditional taste. Everyday goodness.' &&
    current === 0;
  const image = custom ? settings.heroImage : slide.image;
  return (
    <section
      className={'pantry-hero ' + (image ? 'pantry-split' : '')}
      aria-label="Featured collections"
      aria-roledescription="carousel"
    >
      <div className="pantry-frame">
        <div className="pantry-photo" key={image || 'house'}>
          {image ? (
            <Pic
              src={image}
              alt={slide.collection}
              loading="eager"
              widthHint={960}
              sizes="(max-width: 700px) 100vw, 55vw"
            />
          ) : (
            <img
              src="/images/pantry-1280.webp"
              srcSet="/images/pantry-768.webp 768w, /images/pantry-1280.webp 1280w, /images/pantry-1920.webp 1920w"
              sizes="100vw"
              alt={slide.alt}
              fetchpriority="high"
              decoding="async"
            />
          )}
        </div>
        <div className="wrap pantry-inner">
          <div className="pantry-copy" key={current} aria-live="polite">
            <span className="pantry-kicker">
              <Leaf size={14} /> Rooted in tradition
            </span>
            <h1>
              {heroTitle ? (
                settings.heroTitle
              ) : (
                <>
                  {slide.title}
                  <br />
                  {!current && 'Homemade '}
                  <em>{slide.accent}</em>
                </>
              )}
            </h1>
            <p>
              {slide.copy ||
                settings.heroText ||
                'Explore traditional flour mixes, millet laddus, ready-mix podis and homemade masalas.'}
            </p>
            <div className="pantry-actions">
              <Link className="btn" to={slide.to}>
                {slide.action} <ArrowRight size={17} />
              </Link>
              <Link className="btn outline" to="/combos">
                Explore combos
              </Link>
            </div>
          </div>
        </div>
      </div>
      <div className="pantry-strip">
        <div className="wrap pantry-strip-inner">
          <ul>
            {values.map(([Icon, label]) => (
              <li key={label}>
                <Icon size={21} />
                {label}
              </li>
            ))}
          </ul>
          {available.length > 1 && (
            <div className="pantry-controls">
              <button
                aria-label="Previous collection"
                onClick={() =>
                  setIndex((current + available.length - 1) % available.length)
                }
              >
                <ChevronLeft size={18} />
              </button>
              <span aria-hidden="true">
                {current + 1} / {available.length}
              </span>
              <button
                aria-label="Next collection"
                onClick={() => setIndex((current + 1) % available.length)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
