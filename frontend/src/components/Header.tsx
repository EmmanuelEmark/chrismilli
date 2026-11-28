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
  ShoppingBag,
  MessageCircle
} from "lucide-react";

import { useCart } from "../context/CartContext";

import { createContactLink } from "../utils/whatsapp";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  const [searchOpen, setSearchOpen] =
    useState(false);

  const [search, setSearch] = useState("");

  const { totalItems } = useCart();

  const navigate = useNavigate();

  return (
    <header className="site-header">

      <div className="announcement">
        Exceptional wines. Exceptional occasions.
      </div>

      <div className="header-inner container">

        <Link
          to="/"
          className="brand"
          onClick={() => setMenuOpen(false)}
        >
          <img src="/logo.svg" alt="Chrismilli" />

          <div>
            <strong>CHRISMILLI</strong>
            <small>THE WINE COLLECTION</small>
          </div>
        </Link>

        <nav
          className={`navigation ${
            menuOpen ? "navigation-open" : ""
          }`}
        >
          <NavLink
            to="/"
            end
            onClick={() => setMenuOpen(false)}
          >
            Home
          </NavLink>

          <NavLink
            to="/shop"
            onClick={() => setMenuOpen(false)}
          >
            Shop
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

        <div className="header-actions">

          <button
            className="icon-button"
            aria-label="Search products"
            aria-expanded={searchOpen}
            onClick={() =>
              setSearchOpen(!searchOpen)
            }
          >
            <Search size={22} />
          </button>

          <a
            className="icon-button desktop-only"
            href={createContactLink()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Contact Chrismilli"
          >
            <MessageCircle size={22} />
          </a>

          <Link
            to="/cart"
            className="cart-button icon-button"
            aria-label={`Shopping bag, ${totalItems} items`}
          >
            <ShoppingBag size={23} />

            {totalItems > 0 && (
              <span>{totalItems}</span>
            )}
          </Link>

          <button
            className="icon-button mobile-toggle"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            onClick={() =>
              setMenuOpen(!menuOpen)
            }
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <form
          className="header-search container"
          onSubmit={(event) => {
            event.preventDefault();

            navigate(
              `/shop?search=${encodeURIComponent(
                search.trim()
              )}`
            );

            setSearchOpen(false);
            setMenuOpen(false);
          }}
        >
          <input
            autoFocus
            aria-label="Search wines"
            placeholder="Search wines, brands..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />

          <button
            className="primary-button"
            type="submit"
          >
            Search
          </button>
        </form>
      )}
    </header>
  );
}