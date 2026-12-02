import { ErrorBoundary } from './error-boundary.jsx';
import { Policy } from './pages/policies/policies';
import { Contact } from './pages/contact/contact';
import { About } from './pages/about/about';
import React, { useState, useEffect, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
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
import { ShopProvider, useShop } from './store';
import { Home } from './pages/home/home';
const lazyPage = (loader, name) =>
  lazy(() => loader().then((m) => ({ default: m[name] })));
const Listing = lazyPage(() => import('./pages/products/products'), 'Listing'),
  Details = lazyPage(
    () => import('./pages/product-details/product-details'),
    'Details'
  ),
  Wishlist = lazyPage(() => import('./pages/wishlist/wishlist'), 'Wishlist');
const Cart = lazyPage(() => import('./pages/cart/cart'), 'Cart'),
  Checkout = lazyPage(() => import('./pages/checkout/checkout'), 'Checkout'),
  Orders = lazyPage(() => import('./pages/orders/orders'), 'Orders'),
  OrderView = lazyPage(
    () => import('./pages/order-details/order-details'),
    'OrderView'
  );
const Login = lazyPage(() => import('./pages/login/login'), 'Login'),
  Profile = lazyPage(() => import('./pages/profile/profile'), 'Profile');
import { Brand, Pic, Field, api, Empty } from './shared';
import { policies } from './policies';
import './base.css';
import './style.css';
import './refresh.css';
import '@fontsource-variable/dm-sans/wght.css';
import './light-theme.css';
function Header() {
  const { cart, wishlist, settings, data } = useShop(),
    [menu, setMenu] = useState(false),
    [search, setSearch] = useState(false),
    [q, setQ] = useState(''),
    nav = useNavigate(),
    loc = useLocation();
  useEffect(() => {
    setMenu(false);
    setSearch(false);
  }, [loc.pathname, loc.search]);
  useEffect(() => {
    function close(event) {
      if (event.key === 'Escape') {
        setMenu(false);
        setSearch(false);
      }
    }
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);
  const count = cart.reduce((s, i) => s + i.quantity, 0);
  return (
    <>
      <div className="announcement">
        {settings.data?.announcement || 'Traditional taste. Everyday goodness.'}
      </div>
      <header className="header">
        <div className="wrap nav">
          <button
            className="icon-btn mobile-menu"
            aria-label={menu ? 'Close menu' : 'Open menu'}
            aria-expanded={menu}
            onClick={() => {
              setMenu(!menu);
              setSearch(false);
            }}
          >
            {menu ? <X /> : <Menu />}
          </button>
          <Link to="/" aria-label="Barathi Nutrition home">
            <Brand />
          </Link>
          <nav className={'nav-links ' + (menu ? 'open' : '')}>
            <NavLink to="/" end>
              Home
            </NavLink>
            <div className="nav-drop">
              <NavLink to="/products">
                Products <ChevronDown size={14} />
              </NavLink>
              <div className="drop">
                <Link to="/products">All products</Link>
                {data.categories
                  .filter((c) => c.navigation)
                  .map((c) => (
                    <Link key={c._id} to={'/category/' + c.slug}>
                      {c.name}
                    </Link>
                  ))}
              </div>
            </div>
            <NavLink to="/combos">Combo Packs</NavLink>
            <NavLink to="/best-sellers">Best Sellers</NavLink>
            <NavLink to="/about">About Us</NavLink>
            <NavLink to="/contact">Contact</NavLink>
            <NavLink className="mobile-wishlist" to="/wishlist">
              Wishlist
            </NavLink>
          </nav>
          <div className="nav-actions">
            <button
              className="icon-btn"
              aria-label="Search"
              aria-expanded={search}
              onClick={() => {
                setSearch(!search);
                setMenu(false);
              }}
            >
              <Search size={22} />
            </button>
            <Link
              className="icon-btn desktop-action"
              to="/wishlist"
              aria-label="Wishlist"
            >
              <Heart size={22} />
              {wishlist.length > 0 && (
                <span className="count">{wishlist.length}</span>
              )}
            </Link>
            <Link
              className="icon-btn desktop-action"
              to="/profile"
              aria-label="Account"
            >
              <UserRound size={22} />
            </Link>
            <Link className="icon-btn" to="/cart" aria-label="Shopping bag">
              <ShoppingBag size={22} />
              {count > 0 && <span className="count">{count}</span>}
            </Link>
          </div>
        </div>
        {search && (
          <form
            className="wrap header-search row"
            onSubmit={(e) => {
              e.preventDefault();
              nav('/products?q=' + encodeURIComponent(q));
              setSearch(false);
            }}
          >
            <input
              aria-label="Search store"
              autoFocus
              placeholder="Search products and combo packs"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <button className="btn">Search</button>
          </form>
        )}
      </header>
      <nav className="bottom-nav">
        {[
          [HomeIcon, 'Home', '/'],
          [Grid2X2, 'Shop', '/products'],
          [Boxes, 'Combos', '/combos'],
          [ShoppingBag, 'Bag', '/cart'],
          [UserRound, 'Account', '/profile'],
        ].map(([I, l, to]) => (
          <NavLink key={to} to={to} end={to === '/'}>
            <I size={21} />
            <span>
              {l}
              {l === 'Bag' && count ? ` (${count})` : ''}
            </span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}
function Footer() {
  const { settings } = useShop(),
    s = settings.data || {};
  return (
    <footer>
      <div className="wrap footer-grid">
        <div className="stack">
          <Brand />
          <p>
            Traditional favourites and thoughtfully curated food for everyday
            life.
          </p>
          {s.email && (
            <a href={'mailto:' + s.email}>
              <Mail size={16} /> {s.email}
            </a>
          )}
          {s.phone && (
            <a href={'tel:' + s.phone}>
              <Phone size={16} /> {s.phone}
            </a>
          )}
          {s.address && (
            <p>
              <MapPin size={16} /> {s.address}
            </p>
          )}
        </div>
        <div>
          <h4>Explore</h4>
          {[
            ['Products', '/products'],
            ['Combo packs', '/combos'],
            ['Best sellers', '/best-sellers'],
            ['About us', '/about'],
            ['Contact', '/contact'],
          ].map(([l, t]) => (
            <Link key={t} to={t}>
              {l}
            </Link>
          ))}
        </div>
        <div>
          <h4>Customer care</h4>
          <Link to="/my-orders">My orders</Link>
          <Link to="/profile">My account</Link>
          <Link to="/wishlist">Wishlist</Link>
          {s.whatsapp && (
            <a
              href={'https://wa.me/' + s.whatsapp.replace(/\D/g, '')}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp support
            </a>
          )}
        </div>
        <div>
          <h4>Policies</h4>
          {Object.entries(policies).map(([k, [label]]) => (
            <Link key={k} to={'/policies/' + k}>
              {label}
            </Link>
          ))}
        </div>
      </div>
      <div className="wrap footer-bottom">
        © {new Date().getFullYear()} Barathi Nutrition. All rights reserved.
      </div>
    </footer>
  );
}
function App() {
  const loc = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [loc.pathname]);
  return (
    <>
      <a className="skip-link" href="#store-content">
        Skip to content
      </a>
      <Header />
      <div
        id="store-content"
        className="route-enter"
        key={loc.pathname}
        tabIndex={-1}
      >
        <Suspense
          fallback={
            <main className="wrap section" aria-busy="true">
              <div className="skeleton-block page-skeleton" />
            </main>
          }
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Listing />} />
            <Route path="/search" element={<Listing />} />
            <Route path="/combos" element={<Listing mode="combo" />} />
            <Route path="/best-sellers" element={<Listing mode="best" />} />
            <Route path="/category/:slug" element={<Listing />} />
            <Route path="/product/:slug" element={<Details type="single" />} />
            <Route path="/combo/:slug" element={<Details type="combo" />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-success/:id" element={<OrderView success />} />
            <Route path="/my-orders" element={<Orders />} />
            <Route path="/my-orders/:id" element={<OrderView />} />
            <Route path="/profile" element={<Profile />} />
            {[
              ['login', 'login'],
              ['register', 'register'],
              ['forgot-password', 'forgot'],
              ['reset-password', 'reset'],
            ].map(([p, m]) => (
              <Route
                key={p}
                path={'/' + p}
                element={<Login key={m} mode={m} />}
              />
            ))}
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/policies" element={<Policy />} />
            <Route path="/policies/:key" element={<Policy />} />
            <Route
              path="*"
              element={
                <main className="wrap section">
                  <Empty title="Page not found" />
                  <Link className="btn" to="/">
                    Go home
                  </Link>
                </main>
              }
            />
          </Routes>
        </Suspense>
      </div>
      <Footer />
    </>
  );
}
createRoot(document.getElementById('root')).render(
  <ErrorBoundary>
    <BrowserRouter>
      <ShopProvider>
        <App />
      </ShopProvider>
    </BrowserRouter>
  </ErrorBoundary>
);
