import React, { useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { X } from 'lucide-react';
import { Brand } from './shared';

const links = [
  ['/', 'Home'],
  ['/products', 'Products'],
  ['/combos', 'Combo packs'],
  ['/cart', 'Cart'],
  ['/wishlist', 'Wishlist'],
  ['/my-orders', 'My orders'],
  ['/profile', 'My account'],
  ['/about', 'About us'],
  ['/contact', 'Contact'],
];
export function MobileMenu({ open, close, count }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const dialog = ref.current;
    dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const desktop = window.matchMedia('(min-width:901px)');
    const onResize = () => {
      if (desktop.matches) dialog.close();
    };
    desktop.addEventListener('change', onResize);
    return () => {
      desktop.removeEventListener('change', onResize);
      document.body.style.overflow = previous;
      if (dialog.open) dialog.close();
    };
  }, [open]);
  return (
    <dialog
      ref={ref}
      className="store-drawer"
      aria-label="Site menu"
      onClose={close}
      onClick={(event) => {
        if (
          event.target === ref.current &&
          event.clientX >= ref.current.getBoundingClientRect().right
        )
          close();
      }}
    >
      <div className="row between">
        <Brand />
        <button
          type="button"
          className="icon-btn"
          aria-label="Close menu"
          onClick={close}
        >
          <X />
        </button>
      </div>
      <nav aria-label="Mobile navigation">
        {links.map(([path, label]) => (
          <NavLink key={path} end={path === '/'} to={path} onClick={close}>
            {label}
            {path === '/cart' && count > 0 ? ' (' + count + ')' : ''}
          </NavLink>
        ))}
      </nav>
    </dialog>
  );
}
