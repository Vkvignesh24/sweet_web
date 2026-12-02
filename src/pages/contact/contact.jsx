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
import './contact.css';
function ContactContent() {
  const { settings } = useShop(),
    s = settings.data || {},
    [msg, setMsg] = useState(''),
    [busy, setBusy] = useState(false);
  return (
    <main className="wrap section">
      <div className="page-title">
        <div className="eyebrow">We're here to help</div>
        <h1>Contact us</h1>
        <p>Questions about a product or an order? Send us a message.</p>
      </div>
      <div className="checkout-grid">
        <form
          className="panel stack"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setMsg('');
            try {
              await api('/contact', {
                method: 'POST',
                body: Object.fromEntries(new FormData(e.target)),
              });
              e.target.reset();
              setMsg('Your message has been received.');
            } catch (err) {
              setMsg(err.message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <Field label="Name" name="name" required />
          <Field label="Email" name="email" type="email" required />
          <Field label="Message">
            <textarea name="message" maxLength={3000} required />
          </Field>
          <button className="btn" disabled={busy}>
            {busy ? 'Sending…' : 'Send message'}
          </button>
          {msg && <p role="status">{msg}</p>}
        </form>
        <div className="panel stack">
          <h3>Barathi Nutrition</h3>
          {s.email && <a href={'mailto:' + s.email}>{s.email}</a>}
          {s.phone && <a href={'tel:' + s.phone}>{s.phone}</a>}
          {s.address && <p>{s.address}</p>}
          {s.whatsapp && (
            <a
              className="btn outline"
              href={'https://wa.me/' + s.whatsapp.replace(/\D/g, '')}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp us
            </a>
          )}
          <p>
            Use the enquiry form for product information, order questions and
            support.
          </p>
        </div>
      </div>
    </main>
  );
}
export function Contact(props) {
  return (
    <div className="page-contact">
      <ContactContent {...props} />
    </div>
  );
}
