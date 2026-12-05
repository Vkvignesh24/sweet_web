import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, UserRound, Package, Heart, LogOut } from 'lucide-react';
import { api, Field, Brand } from '../../shared';
import { useShop } from '../../store';
import './profile.css';
function ProfileContent() {
  const { user, ready, setUser, signOut } = useShop();
  const nav = useNavigate();
  const [message, setMessage] = useState('');
  if (!ready) return <main className="wrap section">Loading…</main>;
  if (!user)
    return (
      <main className="wrap section narrow stack">
        <h1>Your account</h1>
        <p>Sign in to manage your profile and purchases.</p>
        <Link className="btn" to="/login">
          Sign in
        </Link>
        <Link className="btn outline" to="/my-orders">
          View guest orders
        </Link>
      </main>
    );
  return (
    <main className="wrap section narrow stack">
      <div className="page-title">
        <div className="eyebrow">Your account</div>
        <h1>Hello, {user.name}</h1>
        <p>{user.email}</p>
      </div>
      <div className="account-links">
        <Link className="panel stack" to="/my-orders">
          <Package />
          <b>My orders</b>
          <small>View purchases</small>
        </Link>
        <Link className="panel stack" to="/wishlist">
          <Heart />
          <b>Wishlist</b>
          <small>Saved favourites</small>
        </Link>
      </div>
      <form
        className="panel stack"
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            setUser(
              await api('/auth/profile', {
                method: 'PATCH',
                body: { name: new FormData(e.target).get('name') },
              })
            );
            setMessage('Profile updated');
          } catch (err) {
            setMessage(err.message);
          }
        }}
      >
        <h3>
          <UserRound size={19} /> Personal information
        </h3>
        <Field
          label="Full name"
          name="name"
          defaultValue={user.name}
          required
        />
        <button className="btn">Save profile</button>
        {message && <p>{message}</p>}
      </form>
      <div className="panel stack">
        <h3>Saved addresses</h3>
        {!user.addresses?.length && <p>Save an address at checkout.</p>}
        {user.addresses?.map((a, i) => (
          <div className="row between" key={i}>
            <p>
              {[a.address, a.area, a.city, a.state, a.pin].filter(Boolean).join(', ')}
            </p>
            <button
              className="btn danger"
              onClick={async () => {
                try {
                  setUser(
                    await api('/auth/profile', {
                      method: 'PATCH',
                      body: {
                        addresses: user.addresses.filter((_, j) => i !== j),
                      },
                    })
                  );
                } catch (e) {
                  setMessage(e.message);
                }
              }}
            >
              Remove
            </button>
          </div>
        ))}
      </div>
      <button
        className="btn outline"
        onClick={async () => {
          try {
            await signOut();
            nav('/');
          } catch (e) {
            setMessage(e.message);
          }
        }}
      >
        <LogOut size={18} /> Sign out
      </button>
    </main>
  );
}
export function Profile(props) {
  return (
    <div className="page-profile">
      <ProfileContent {...props} />
    </div>
  );
}
