import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { FiArrowUpRight, FiMenu, FiX } from 'react-icons/fi';
import restaurantMark from '../assets/restaurant-mark.svg';

const links = [
  { to: '/', label: 'Our Story' },
  { to: '/menu', label: 'The Menu' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <nav className="nav-shell container" aria-label="Main navigation">
        <Link className="brand" to="/" onClick={() => setOpen(false)}>
          <span className="brand-mark" aria-hidden="true"><img src={restaurantMark} alt="" /></span>
          <span className="brand-copy"><strong>Jaineela</strong><small>HOTEL · SANGOLA</small></span>
        </Link>
        <button className="mobile-menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <FiX /> : <FiMenu />}
        </button>
        <div className={`nav-links ${open ? 'is-open' : ''}`}>
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={() => setOpen(false)}>
              {link.label}
            </NavLink>
          ))}
          <Link className="button button-outline nav-reserve" to="/#visit" onClick={() => setOpen(false)}>Find us <FiArrowUpRight /></Link>
        </div>
      </nav>
    </header>
  );
}
