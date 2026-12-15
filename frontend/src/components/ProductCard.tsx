import { Link } from "react-router-dom";
import { ChevronRight, Wine } from "lucide-react";

import type { Product } from "../types";
import { formatCurrency } from "../utils/currency";

interface Props {
  product: Product;
}

export default function ProductCard({ product }: Props) {
  return (
    <article className="modern-product-card">
      <Link
        to={`/product/${product._id}`}
        className="modern-product-link"
      >
        <div className="modern-product-image-wrap">
          {product.featured && (
            <span className="modern-product-badge">
              Featured
            </span>
          )}

          {product.stock === 0 && (
            <span className="modern-stock-badge">
              Out of stock
            </span>
          )}

          {product.images[0]?.url ? (
            <img
              src={product.images[0].url}
              alt={product.name}
              className="modern-product-image"
              loading="lazy"
            />
          ) : (
            <div className="modern-product-placeholder">
              <Wine size={56} strokeWidth={1.4} />
            </div>
          )}
        </div>

        <div className="modern-product-info">
          <p className="modern-product-meta">
            {product.category}
            {product.bottleSize ? ` • ${product.bottleSize}` : ""}
          </p>

          <h3 className="modern-product-title">
            {product.name}
          </h3>

          <div className="modern-product-price-row">
            <div>
              <p className="modern-price-label">
                Bottle
              </p>
              <h4 className="modern-product-price">
                {formatCurrency(product.bottlePrice)}
              </h4>
            </div>

            <div className="modern-carton-block">
              <p className="modern-price-label">
                Carton ({product.bottlesPerCarton})
              </p>
              <p className="modern-carton-price">
                {formatCurrency(product.cartonPrice)}
              </p>
            </div>
          </div>

          <div className="modern-product-footer">
            <span className="modern-view-details">
              View details
            </span>

            <ChevronRight size={18} />
          </div>
        </div>
      </Link>
    </article>
  );
}