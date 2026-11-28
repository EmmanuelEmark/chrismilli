import { Link } from "react-router-dom";

import {
  MessageCircle,
  Phone,
  ArrowUpRight
} from "lucide-react";

import { createContactLink } from "../utils/whatsapp";

export default function Footer() {
  return (
    <footer className="site-footer">

      <div className="container footer-grid">

        <div className="footer-brand">

          <Link to="/" className="brand">

            <img src="/logo.svg" alt="Chrismilli" />

            <div>
              <strong>CHRISMILLI</strong>
              <small>THE WINE COLLECTION</small>
            </div>

          </Link>

          <p>
            A thoughtfully curated collection
            for memorable occasions and
            exceptional moments.
          </p>
        </div>

        <div className="footer-column">
          <h3>Explore</h3>

          <Link to="/">Home</Link>
          <Link to="/shop">Our collection</Link>
          <Link to="/about">About us</Link>
          <Link to="/contact">Contact</Link>
        </div>

        <div className="footer-column">
          <h3>Customer care</h3>

          <Link to="/faq">
            Frequently asked questions
          </Link>

          <Link to="/cart">Shopping bag</Link>

          <a
            href={createContactLink()}
            target="_blank"
            rel="noopener noreferrer"
          >
            Order enquiries <ArrowUpRight size={14} />
          </a>
        </div>

        <div className="footer-column">
          <h3>Get in touch</h3>

          <a href="tel:+2349037923291">
            <Phone size={17} />
            09037923291
          </a>

          <a
            href={createContactLink()}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle size={17} />
            Chat on WhatsApp
          </a>
        </div>

      </div>

      <div className="container footer-bottom">

        <p>
          © {new Date().getFullYear()} Chrismilli.
          All rights reserved.
        </p>

        <p>
          Alcoholic beverages are for adults only.
          Please drink responsibly.
        </p>

      </div>
    </footer>
  );
}