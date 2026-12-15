import { useState } from "react";

import {
  Link,
  NavLink,
  useNavigate
} from "react-router-dom";

import {
  Menu,
  X,
  Search,
  ShoppingCart,
  MessageCircle
} from "lucide-react";
import { useCart } from "../context/CartContext";

import { createContactLink } from "../utils/whatsapp";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);

  const [search, setSearch] = useState("");

  const { totalItems } = useCart();

  const navigate = useNavigate();

  return (
    <header className="luxury-header">

      {/* TOP ANNOUNCEMENT */}

      <div className="luxury-announcement">

        <a
          href={createContactLink()}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle size={15} />

          <span>
            WhatsApp: 09037923291
          </span>
        </a>

        <span className="announcement-divider">
          |
        </span>

        <span>
          Premium wine collection
        </span>

      </div>

      {/* MAIN HEADER */}

      <div className="luxury-header-inner">

        <button
          type="button"
          className="luxury-icon mobile-menu-button"
          aria-label="Open navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen
            ? <X size={25} />
            : <Menu size={25} />}
        </button>

        <Link
          to="/"
          className="luxury-brand"
          onClick={() => setMenuOpen(false)}
        >

          <img
            src="/logo.svg"
            alt="Chrismilli logo"
          />

          <div>
            <strong>CHRISMILLI</strong>

            <small>
              THE WINE COLLECTION
            </small>
          </div>

        </Link>

        {/* DESKTOP NAVIGATION */}

        <nav className="luxury-desktop-nav">

          <NavLink to="/" end>
            Home
          </NavLink>

          

          <NavLink to="/about">
            About us
          </NavLink>

          <NavLink to="/contact">
            Contact
          </NavLink>

        </nav>

        {/* HEADER ICONS */}

        <div className="luxury-header-actions">

          

          <button
            type="button"
            className="luxury-icon"
            aria-label="Search products"
            aria-expanded={searchOpen}
            onClick={() =>
              setSearchOpen(!searchOpen)
            }
          >
            <Search size={23} />
          </button>

          <Link
            to="/cart"
            className="luxury-icon luxury-cart"
            aria-label={`Shopping cart, ${totalItems} items`}
          >

           <ShoppingCart size={24} />

            {totalItems > 0 && (
              <span className="luxury-cart-count">
                {totalItems}
              </span>
            )}

          </Link>

        </div>

      </div>

      {/* MOBILE NAVIGATION */}

      {menuOpen && (
        <nav className="luxury-mobile-nav">

          <NavLink
            to="/"
            end
            onClick={() => setMenuOpen(false)}
          >
            Home
          </NavLink>

          

          <NavLink
            to="/about"
            onClick={() => setMenuOpen(false)}
          >
            About us
          </NavLink>

          <NavLink
            to="/contact"
            onClick={() => setMenuOpen(false)}
          >
            Contact
          </NavLink>

        </nav>
      )}

      {/* SEARCH BAR */}

      {searchOpen && (
        <form
          className="luxury-search"
          onSubmit={(event) => {
            event.preventDefault();

            navigate(
  `/?search=${encodeURIComponent(
    search.trim()
  )}`
);

            setSearchOpen(false);
            setMenuOpen(false);
          }}
        >

          <Search size={20} />

          <input
            autoFocus
            placeholder="Search our collection..."
            aria-label="Search collection"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />

          <button type="submit">
            Search
          </button>

        </form>
      )}

    </header>
  );
}