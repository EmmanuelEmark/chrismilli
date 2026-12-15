import { useEffect, useState } from "react";

import {
  Link,
  useParams
} from "react-router-dom";

import {
  ShoppingCart,
  Wine,
  ArrowLeft
} from "lucide-react";

import toast from "react-hot-toast";

import api from "../services/api";

import type {
  Product,
  ProductResponse,
  PurchaseType
} from "../types";

import { useCart } from "../context/CartContext";

import { formatCurrency } from "../utils/currency";

import QuantitySelector from "../components/QuantitySelector";

export default function ProductDetails() {
  const { id } = useParams();

  const [product, setProduct] =
    useState<Product | null>(null);

  const [loading, setLoading] = useState(true);

  const [purchaseType, setPurchaseType] =
    useState<PurchaseType>("bottle");

  const [quantity, setQuantity] = useState(1);

  const [imageIndex, setImageIndex] = useState(0);

  const { addToCart } = useCart();

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setProduct(null);
    setQuantity(1);
    setPurchaseType("bottle");
    setImageIndex(0);

    api
      .get<ProductResponse>(
        `/products/${id}`,
        { signal: controller.signal }
      )
      .then(({ data }) =>
        setProduct(data.product)
      )
      .catch(() => {
        if (!controller.signal.aborted) {
          setProduct(null);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <div className="empty-state">
        Loading product...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="empty-state">
        <h2>Product unavailable</h2>
        <Link to="/">Return to shop</Link>
      </div>
    );
  }

  const price =
    purchaseType === "carton"
      ? product.cartonPrice
      : product.bottlePrice;

  const max =
    purchaseType === "carton"
      ? Math.floor(
          product.stock / product.bottlesPerCarton
        )
      : product.stock;

  const bottles =
    purchaseType === "carton"
      ? quantity * product.bottlesPerCarton
      : quantity;

  return (
    <main className="container section">

      <Link to="/" className="text-link">
        <ArrowLeft size={18} />
        Back to collection
      </Link>

      <div className="product-details">

        <div className="product-gallery">

          <div className="main-product-image">

            {product.images[imageIndex]?.url ? (
              <img
                src={product.images[imageIndex].url}
                alt={product.name}
              />
            ) : (
              <Wine size={120} />
            )}

          </div>

          <div className="image-thumbnails">

            {product.images.map((image, index) => (
              <button
                key={image.publicId}
                className={
                  imageIndex === index
                    ? "selected"
                    : ""
                }
                onClick={() => setImageIndex(index)}
                aria-label={`View product image ${index + 1}`}
              >
                <img
                  src={image.url}
                  alt={`${product.name} ${index + 1}`}
                />
              </button>
            ))}

          </div>
        </div>

        <div className="product-description">

          <span className="eyebrow">
            {product.category} · {product.brand}
          </span>

          <h1>{product.name}</h1>

          <div className="detail-price">
            {formatCurrency(price)}
          </div>

          <p className="muted">
            {product.bottleSize}
            {product.country &&
              ` · ${product.country}`}
          </p>

          <p className="description">
            {product.description}
          </p>

          <h3>Choose purchase type</h3>

          <div className="purchase-options">

            <button
              className={`purchase-option ${
                purchaseType === "bottle"
                  ? "selected"
                  : ""
              }`}
              onClick={() => {
                setPurchaseType("bottle");
                setQuantity(1);
              }}
            >
              <strong>Single bottle</strong>

              <span>
                {formatCurrency(product.bottlePrice)}
              </span>
            </button>

            <button
              className={`purchase-option ${
                purchaseType === "carton"
                  ? "selected"
                  : ""
              }`}
              onClick={() => {
                setPurchaseType("carton");
                setQuantity(1);
              }}
            >
              <strong>
                Carton ({product.bottlesPerCarton})
              </strong>

              <span>
                {formatCurrency(product.cartonPrice)}
              </span>
            </button>

          </div>

          <p className="availability">
            {max > 0
              ? `${max} ${
                  purchaseType === "carton"
                    ? "cartons"
                    : "bottles"
                } available`
              : "Currently unavailable"}
          </p>

          <div className="purchase-quantity">

            <strong>Quantity</strong>

            <QuantitySelector
              quantity={quantity}
              max={max}
              onChange={setQuantity}
            />

          </div>

          <div className="purchase-summary">

            <span>
              Total: {max > 0 ? bottles : 0} bottles
            </span>

            <strong>
              {formatCurrency(
                max > 0 ? price * quantity : 0
              )}
            </strong>

          </div>

          <button
            className="primary-button full-width compact-cart-button"
            disabled={max < quantity}
            onClick={() => {
              const added = addToCart(
                product,
                purchaseType,
                quantity
              );

              if (added) {
                toast.success(
                  "Product added to your bag"
                );
              } else {
                toast.error(
                  "Requested quantity exceeds available stock"
                );
              }
            }}
          >
            <ShoppingCart size={17} /> 
            Add  to Cart
          </button>

          <Link
            to="/cart"
            className="outline-button full-width compact-cart-button"
          >
            View Cart
          </Link>

        </div>

      </div>
    </main>
  );
}