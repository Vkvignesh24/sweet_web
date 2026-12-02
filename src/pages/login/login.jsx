import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, UserRound, Package, Heart, LogOut } from 'lucide-react';
import { api, Field, Brand } from '../../shared';
import { useShop } from '../../store';
import './login.css';
function LoginContent({ mode = 'login' }) {
  const [name, setName] = useState(''),
    [email, setEmail] = useState(''),
    [password, setPassword] = useState(''),
    [show, setShow] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [message, setMessage] = useState('');
  const { signIn } = useShop(),
    nav = useNavigate(),
    [params] = useSearchParams();
  const title = {
    login: 'Welcome back',
    register: 'Create your account',
    forgot: 'Reset your password',
    reset: 'Choose a new password',
  }[mode];
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const result = await api('/auth/' + mode, {
        method: 'POST',
        body: { name, email, password, token: params.get('token') },
      });
      if (['login', 'register'].includes(mode)) {
        signIn(result);
        const next = params.get('next');
        nav(
          next && /^\/(?!\/)[a-zA-Z0-9/\-?=&]+$/.test(next) ? next : '/profile',
          { replace: true }
        );
      } else
        setMessage(
          mode === 'forgot'
            ? result.message
            : 'Password updated. You can now sign in.'
        );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth-wrap">
      <div className="auth-art">
        <div>
          <div className="eyebrow">Barathi Nutrition</div>
          <h2>
            Good food.
            <br />
            Good moments.
          </h2>
          <p>Traditional favourites, thoughtfully brought together.</p>
        </div>
      </div>
      <form className="auth-form stack" onSubmit={submit}>
        <Brand />
        <h1>{title}</h1>
        <p>
          {mode === 'login'
            ? 'Sign in to manage your account and orders.'
            : mode === 'register'
              ? 'Join us and discover your everyday favourites.'
              : 'Follow the steps to regain access to your account.'}
        </p>
        {mode === 'register' && (
          <Field
            label="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoComplete="name"
          />
        )}
        {mode !== 'reset' && (
          <Field
            label="Email address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        )}
        {mode !== 'forgot' && (
          <Field label="Password">
            <div className="password">
              <input
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={mode === 'login' ? 1 : 8}
                autoComplete={
                  mode === 'login' ? 'current-password' : 'new-password'
                }
              />
              <button
                type="button"
                className="icon-btn"
                aria-label="Show or hide password"
                onClick={() => setShow(!show)}
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </Field>
        )}
        {mode === 'login' && (
          <Link className="text-link" to="/forgot-password">
            Forgot password?
          </Link>
        )}
        {error && <div className="error-box">{error}</div>}
        {message && <div className="notice">{message}</div>}
        <button className="btn" disabled={busy}>
          {busy
            ? 'Please wait…'
            : {
                login: 'Sign in',
                register: 'Create account',
                forgot: 'Send reset link',
                reset: 'Update password',
              }[mode]}
        </button>
        {mode === 'login' ? (
          <p>
            New here?{' '}
            <Link className="text-link" to="/register">
              Create an account
            </Link>
          </p>
        ) : (
          <Link className="text-link" to="/login">
            Back to sign in
          </Link>
        )}
      </form>
    </main>
  );
}
export function Login(props) {
  return (
    <div className="page-login">
      <LoginContent {...props} />
    </div>
  );
}
