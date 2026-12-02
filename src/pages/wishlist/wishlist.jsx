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
import './wishlist.css';
function WishlistContent() {
  const { all, wishlist, catalog } = useShop();
  return (
    <main className="wrap section">
      <h1>Your wishlist</h1>
      <State {...catalog}>
        <ProductGrid items={all.filter((p) => wishlist.includes(p._id))} />
      </State>
    </main>
  );
}
export function Wishlist(props) {
  return (
    <div className="page-wishlist">
      <WishlistContent {...props} />
    </div>
  );
}
