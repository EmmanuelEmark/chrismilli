import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import {
  ArrowRight,
  Wine,
  Package,
  MessageCircle,
  ShieldCheck
} from "lucide-react";

import api from "../services/api";

import ProductCard from "../components/ProductCard";

import {
  CATEGORIES
} from "../types";

import type {
  Product,
  ProductsResponse
} from "../types";

export default function Home() {
  const [products, setProducts] =
    useState<Product[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] = useState(false);

  useEffect(() => {

    api
      .get<ProductsResponse>("/products", {
        params: {
          featured: true,
          limit: 8
        }
      })
      .then((response) => {
        setProducts(response.data.products);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));

  }, []);

  return (
    <main>

      {/* HERO SECTION */}

      <section className="hero">

        <div className="container hero-content">

          <div className="hero-copy">

            <span className="eyebrow gold-text">
              THE CHRISMILLI COLLECTION
            </span>

            <h1>
              Good taste.
              <br />
              Exceptional
              <br />
              <em>moments.</em>
            </h1>

            <p>
              Discover an elegant collection
              of wines for celebrations,
              special occasions and thoughtful
              gifting.
            </p>

            <Link
              to="/shop"
              className="gold-button"
            >
              Explore our collection
              <ArrowRight size={19} />
            </Link>

            <div className="hero-note">
              Available by bottle or carton
            </div>

          </div>

          <div className="hero-art">

            <div className="hero-art-ring" />

            <Wine
              size={220}
              strokeWidth={0.65}
            />

            <span>CHRISMILLI</span>

            <small>THE WINE COLLECTION</small>

          </div>

        </div>
      </section>

      {/* STORE BENEFITS */}

      <section className="benefits">

        <div className="container benefits-grid">

          <div>
            <Wine />
            <span>
              <strong>Curated collection</strong>
              <small>Discover our selection</small>
            </span>
          </div>

          <div>
            <Package />
            <span>
              <strong>Bottles and cartons</strong>
              <small>Flexible purchase options</small>
            </span>
          </div>

          <div>
            <MessageCircle />
            <span>
              <strong>WhatsApp ordering</strong>
              <small>Direct customer support</small>
            </span>
          </div>

          <div>
            <ShieldCheck />
            <span>
              <strong>Order confirmation</strong>
              <small>Confirm before payment</small>
            </span>
          </div>

        </div>
      </section>

      {/* CATEGORIES */}

      <section className="section container">

        <div className="section-heading centered">

          <span className="eyebrow">
            FIND YOUR PREFERENCE
          </span>

          <h2>Explore by category</h2>

          <p>
            A collection for different tastes
            and occasions.
          </p>

        </div>

        <div className="category-grid">

          {CATEGORIES.map((category, index) => (
            <Link
              key={category}
              to={`/shop?category=${encodeURIComponent(
                category
              )}`}
              className={`category-card category-${index}`}
            >
              <Wine
                size={44}
                strokeWidth={1}
              />

              <h3>{category}</h3>

              <span>
                Explore
                <ArrowRight size={15} />
              </span>

            </Link>
          ))}

        </div>

      </section>

      {/* FEATURED PRODUCTS */}

      <section className="featured-section section">

        <div className="container">

          <div className="section-heading heading-row">

            <div>
              <span className="eyebrow">
                SELECTED FOR YOU
              </span>

              <h2>Featured collection</h2>
            </div>

            <Link to="/shop" className="text-link">
              View all products
              <ArrowRight size={18} />
            </Link>

          </div>

          {loading ? (
            <p className="empty-state">
              Loading collection...
            </p>
          ) : error ? (
            <p className="empty-state">
              Unable to load products.
              Please refresh the page.
            </p>
          ) : products.length === 0 ? (
            <p className="empty-state">
              Our featured collection will
              appear here soon.
            </p>
          ) : (
            <div className="product-grid">

              {products.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                />
              ))}

            </div>
          )}

        </div>

      </section>

      {/* BRAND SECTION */}

      <section className="brand-story">

        <div className="container">

          <span className="eyebrow gold-text">
            THE CHRISMILLI EXPERIENCE
          </span>

          <h2>
            Every bottle.
            <br />
            Every occasion.
            <br />
            Every story.
          </h2>

          <p>
            Discover something special for
            your next memorable occasion.
          </p>

          <Link
            to="/about"
            className="gold-button"
          >
            Discover Chrismilli
            <ArrowRight size={18} />
          </Link>

        </div>

      </section>

    </main>
  );
}