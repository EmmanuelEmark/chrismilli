import { Link } from "react-router-dom";

import { Wine } from "lucide-react";

import type { Product } from "../types";

import { formatCurrency } from "../utils/currency";

interface Props {
  product: Product;
}

export default function ProductCard({
  product
}: Props) {

  return (

    <article className="modern-product-card">

      <Link
        to={`/product/${product._id}`}
        className="modern-product-link"
      >

        {/* PRODUCT IMAGE */}

        <div className="modern-product-image-wrap">

          {product.images[0]?.url ? (

            <img
              src={product.images[0].url}
              alt={product.name}
              className="modern-product-image"
              loading="lazy"
            />

          ) : (

            <div className="modern-product-placeholder">

              <Wine size={50} strokeWidth={1.2} />

            </div>

          )}

          {product.stock === 0 && (

            <span className="modern-stock-badge">
              Out of stock
            </span>

          )}

        </div>

        {/* PRODUCT INFORMATION */}

        <div className="modern-product-info">

          <h3 className="modern-product-title">
            {product.name}
          </h3>

          <p className="modern-product-meta">

            {product.category}

            {product.bottleSize
              ? ` · ${product.bottleSize}`
              : ""}

          </p>

          {/* BOTTLE PRICE */}

          <div className="modern-product-price-row">

            <strong className="modern-product-price">

              {formatCurrency(product.bottlePrice)}

            </strong>

            <span className="modern-price-label">
              / bottle
            </span>

          </div>

          {/* CARTON PRICE */}

          <p className="modern-carton-price">

            Carton ({product.bottlesPerCarton}):{" "}

            <strong>

              {formatCurrency(product.cartonPrice)}

            </strong>

          </p>

        </div>

      </Link>

    </article>

  );
}