import React, { useState, useEffect, lazy, Suspense } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  UserRound,
  Heart,
  Menu,
  X,
  Home as HomeIcon,
  Grid2X2,
  Boxes,
  ChevronDown,
  ArrowRight,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react';
import { ShopProvider, useShop } from '../../store';
import { Brand, Pic, Field, api, Empty } from '../../shared';
import { policies } from '../../policies';
import { editorial, realImage } from '../../imagery';
import './about.css';
function AboutContent() {
  const { settings } = useShop(),
    s = settings.data || {};
  return (
    <main className="wrap section">
      <div className="page-title">
        <div className="eyebrow">Our story</div>
        <h1>{s.storyTitle || 'The Barathi Nutrition promise'}</h1>
      </div>
      <div className="story-inner">
        <Pic
          className="about-img"
          src={realImage(s.storyImage) ? s.storyImage : editorial.kitchen}
          alt="Illustrative traditional food preparation"
        />
        <div className="stack">
          <h2>Tradition at the heart of our store</h2>
          <p>{s.storyText}</p>
          <Link to="/products" className="btn">
            Explore our products <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </main>
  );
}
export function About(props) {
  return (
    <div className="page-about">
      <AboutContent {...props} />
    </div>
  );
}
