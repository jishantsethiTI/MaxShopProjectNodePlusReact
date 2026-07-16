/**
 * The top nav bar (desktop) plus a slide-out drawer (mobile), rendered
 * once at the top of every page (see App.tsx). Same 6 links, shown twice
 * — which one is visible is decided purely by CSS media queries
 * (main-header__nav vs. mobile-nav in styles/main.css), not by this
 * component.
 */
import { useState } from 'react';
import { NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: 'Shop', end: true },
  { to: '/products', label: 'Products', end: false },
  { to: '/cart', label: 'Cart', end: false },
  { to: '/orders', label: 'Orders', end: false },
  { to: '/admin/add-product', label: 'Add Product', end: false },
  { to: '/admin/products', label: 'Admin Products', end: false },
];

function Navigation() {
  // Whether the mobile drawer is open. The original EJS version of this
  // app used vanilla JS + direct DOM manipulation (querySelector +
  // classList.toggle) for this; in React it's just a piece of state that
  // the JSX below reacts to.
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <>
      <div
        className="backdrop"
        style={{ display: mobileNavOpen ? 'block' : 'none' }}
        onClick={() => setMobileNavOpen(false)}
      />
      <header className="main-header">
        <button id="side-menu-toggle" onClick={() => setMobileNavOpen(true)}>
          Menu
        </button>
        <nav className="main-header__nav">
          <ul className="main-header__item-list">
            {links.map(link => (
              <li className="main-header__item" key={link.to}>
                {/* NavLink (unlike a plain Link) automatically adds an
                    "active" class when its `to` matches the current URL —
                    that's what highlights the current page in the nav,
                    with no manual comparison needed. `end` restricts the
                    "Shop" link to matching only "/" exactly, not every route. */}
                <NavLink to={link.to} end={link.end}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <nav className={mobileNavOpen ? 'mobile-nav open' : 'mobile-nav'}>
        <ul className="mobile-nav__item-list">
          {links.map(link => (
            <li className="mobile-nav__item" key={link.to}>
              <NavLink to={link.to} end={link.end} onClick={() => setMobileNavOpen(false)}>
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

export default Navigation;
