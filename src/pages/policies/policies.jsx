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
import './policies.css';
function PolicyContent() {
  const { key } = useParams(),
    { settings } = useShop();
  const [title, body] = policies[key] || [
    'Our policies',
    'Choose a policy to learn more.',
  ];
  return (
    <main className="wrap section policy-layout">
      <aside className="panel stack">
        <h3>Store policies</h3>
        {Object.entries(policies).map(([k, [l]]) => (
          <NavLink key={k} to={'/policies/' + k}>
            {l}
          </NavLink>
        ))}
      </aside>
      <article className="panel stack">
        <div className="eyebrow">Barathi Nutrition</div>
        <h1>{title}</h1>
        {!settings.data?.policies?.[key] && (
          <div className="notice">
            Policy template — store-specific terms and contact details must be
            finalized before commercial launch.
          </div>
        )}
        <p className="policy-body">{settings.data?.policies?.[key] || body}</p>
        <Link className="text-link" to="/contact">
          Contact us for assistance <ArrowRight size={16} />
        </Link>
      </article>
    </main>
  );
}
export function Policy(props) {
  return (
    <div className="page-policies">
      <PolicyContent {...props} />
    </div>
  );
}
