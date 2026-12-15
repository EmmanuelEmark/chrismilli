import { Link } from "react-router-dom";

import {
  ShoppingBag,
  Wine
} from "lucide-react";

import type { Product } from "../types";

import { formatCurrency } from "../utils/currency";

interface Props {
  product: Product;
}

export default function ProductCard({
  product
}: Props) {

  return (
    <article className="luxury-product-card">

      {/* PRODUCT IMAGE */}

      <Link
        to={`/product/${product._id}`}
        className="luxury-product-image"
      >

        {product.images[0]?.url ? (
          <img
            src={product.images[0].url}
            alt={product.name}
            loading="lazy"
          />
        ) : (
          <Wine
            size={65}
            strokeWidth={1}
          />
        )}

        {product.featured && (
          <span className="luxury-product-badge">
            Featured
          </span>
        )}

        {product.stock === 0 && (
          <span className="luxury-stock-badge">
            Out of stock
          </span>
        )}

      </Link>

      {/* PRODUCT INFORMATION */}

      <div className="luxury-product-info">

        <span className="luxury-product-category">

          {product.category}

          {product.bottleSize &&
            ` · ${product.bottleSize}`}

        </span>

        <Link to={`/product/${product._id}`}>
          <h3>{product.name}</h3>
        </Link>

        {/* PRODUCT PRICING */}

        <div className="luxury-product-pricing">

          <strong className="luxury-bottle-price">

            {formatCurrency(
              product.bottlePrice
            )}

          </strong>

          <small>Per bottle</small>

        </div>

        <div className="luxury-carton-price">

          Carton ({product.bottlesPerCarton}):{" "}

          <strong>
            {formatCurrency(
              product.cartonPrice
            )}
          </strong>

        </div>

        {/* PURCHASE BUTTON */}

        <Link
          to={`/product/${product._id}`}
          className="luxury-add-button"
        >

          <ShoppingBag size={17} />

          {product.stock > 0
            ? "Select quantity"
            : "View product"}

        </Link>

      </div>

    </article>
  );
}