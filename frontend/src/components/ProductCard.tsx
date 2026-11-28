import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  Wine
} from "lucide-react";

import type { Product } from "../types";

import { formatCurrency } from "../utils/currency";

export default function ProductCard({
  product
}: {
  product: Product;
}) {
  return (
    <article className="product-card">

      <Link
        to={`/product/${product._id}`}
        className="product-image"
      >
        {product.images[0]?.url ? (
          <img
            src={product.images[0].url}
            alt={product.name}
            loading="lazy"
          />
        ) : (
          <Wine size={75} />
        )}

        {product.featured && (
          <span className="product-tag">
            Featured
          </span>
        )}

        {product.stock === 0 && (
          <span className="stock-tag">
            Out of stock
          </span>
        )}

      </Link>

      <div className="product-info">

        <p className="eyebrow">
          {product.category} · {product.bottleSize}
        </p>

        <Link to={`/product/${product._id}`}>
          <h3>{product.name}</h3>
        </Link>

        <p className="muted">
          {product.brand}
        </p>

        <div className="product-prices">

          <div>
            <small>Per bottle</small>
            <strong>
              {formatCurrency(product.bottlePrice)}
            </strong>
          </div>

          <div>
            <small>
              Carton ({product.bottlesPerCarton})
            </small>
            <strong>
              {formatCurrency(product.cartonPrice)}
            </strong>
          </div>

        </div>

        <Link
          className="outline-button full-width"
          to={`/product/${product._id}`}
        >
          View product
          <ArrowUpRight size={17} />
        </Link>

      </div>
    </article>
  );
}