import { useState } from "react";

import { Link } from "react-router-dom";

import {
  ShoppingBag,
  Trash2,
  MessageCircle,
  ArrowLeft
} from "lucide-react";

import toast from "react-hot-toast";

import {
  useCart,
  getBottleCount
} from "../context/CartContext";

import type {
  ProductResponse,
  CartItem
} from "../types";

import api from "../services/api";

import { formatCurrency } from "../utils/currency";

import { createWhatsAppLink } from "../utils/whatsapp";

import QuantitySelector from "../components/QuantitySelector";

export default function Cart() {
  const {
    items,
    removeFromCart,
    updateQuantity,
    totalBottles,
    subtotal
  } = useCart();

  const [checking, setChecking] = useState(false);

  const [adultConfirmed, setAdultConfirmed] =
    useState(false);

  // ========================================
  // VERIFY PRODUCTS BEFORE CHECKOUT
  // ========================================

  const checkout = async () => {
    if (!adultConfirmed) {
      toast.error(
        "Please confirm age eligibility"
      );

      return;
    }

    setChecking(true);

    try {
      const ids = [
        ...new Set(
          items.map((item) => item.product._id)
        )
      ];

      const latestProducts = await Promise.all(
        ids.map(async (id) => {
          const { data } =
            await api.get<ProductResponse>(
              `/products/${id}`
            );

          return data.product;
        })
      );

      const verified: CartItem[] = items.map(
        (item) => {
          const latest = latestProducts.find(
            (product) =>
              product._id === item.product._id
          );

          if (!latest) {
            throw new Error(
              "A product is no longer available"
            );
          }

          if (
            latest.bottlePrice !==
              item.product.bottlePrice ||
            latest.cartonPrice !==
              item.product.cartonPrice ||
            latest.bottlesPerCarton !==
              item.product.bottlesPerCarton
          ) {
            throw new Error(
              `Details for ${latest.name} have changed. Remove it and add it again.`
            );
          }

          return {
            ...item,
            product: latest
          };
        }
      );

      for (const product of latestProducts) {
        const requested = verified
          .filter(
            (item) =>
              item.product._id === product._id
          )
          .reduce(
            (sum, item) =>
              sum + getBottleCount(item),
            0
          );

        if (requested > product.stock) {
          throw new Error(
            `Insufficient stock for ${product.name}. Please adjust your order.`
          );
        }
      }

      window.location.assign(
        createWhatsAppLink(verified)
      );

    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to verify your order"
      );

    } finally {
      setChecking(false);
    }
  };

  if (items.length === 0) {
    return (
      <main className="empty-state">

        <ShoppingBag
          size={65}
          strokeWidth={1}
        />

        <h2>Your shopping bag is empty</h2>

        <p>
          Explore our collection to find
          something special.
        </p>

        <Link
          to="/shop"
          className="primary-button"
        >
          Explore collection
        </Link>

      </main>
    );
  }

  return (
    <main className="container section">

      <Link
        className="text-link"
        to="/shop"
      >
        <ArrowLeft size={18} />
        Continue shopping
      </Link>

      <h1 className="page-title">
        Your shopping bag
      </h1>

      <div className="cart-layout">

        <div className="cart-items">

          {items.map((item) => {
            const price =
              item.purchaseType === "carton"
                ? item.product.cartonPrice
                : item.product.bottlePrice;

            const max =
              item.purchaseType === "carton"
                ? Math.floor(
                    item.product.stock /
                      item.product.bottlesPerCarton
                  )
                : item.product.stock;

            return (
              <article
                key={`${item.product._id}-${item.purchaseType}`}
                className="cart-item"
              >

                <Link
                  to={`/product/${item.product._id}`}
                  className="cart-image"
                >
                  {item.product.images[0] && (
                    <img
                      src={item.product.images[0].url}
                      alt={item.product.name}
                    />
                  )}
                </Link>

                <div className="cart-item-info">

                  <h3>{item.product.name}</h3>

                  <p className="muted">
                    {item.purchaseType === "carton"
                      ? `Carton (${item.product.bottlesPerCarton} bottles)`
                      : "Individual bottle"}
                  </p>

                  <p>{formatCurrency(price)}</p>

                  <QuantitySelector
                    quantity={item.quantity}
                    max={max}
                    onChange={(quantity) => {
                      if (
                        !updateQuantity(
                          item.product._id,
                          item.purchaseType,
                          quantity
                        )
                      ) {
                        toast.error(
                          "Not enough available stock"
                        );
                      }
                    }}
                  />

                </div>

                <div className="cart-item-end">

                  <strong>
                    {formatCurrency(
                      price * item.quantity
                    )}
                  </strong>

                  <button
                    className="icon-button"
                    aria-label={`Remove ${item.product.name}`}
                    onClick={() =>
                      removeFromCart(
                        item.product._id,
                        item.purchaseType
                      )
                    }
                  >
                    <Trash2 size={19} />
                  </button>

                </div>

              </article>
            );
          })}

        </div>

        <aside className="order-summary">

          <h2>Order summary</h2>

          <div className="summary-row">
            <span>Total bottles</span>
            <strong>{totalBottles}</strong>
          </div>

          <div className="summary-row">
            <span>Delivery</span>
            <span>To be confirmed</span>
          </div>

          <div className="summary-row summary-total">
            <strong>Subtotal</strong>
            <strong>
              {formatCurrency(subtotal)}
            </strong>
          </div>

          <label className="checkbox-label">

            <input
              type="checkbox"
              checked={adultConfirmed}
              onChange={(event) =>
                setAdultConfirmed(
                  event.target.checked
                )
              }
            />

            <span>
              I confirm that I am 18 or older
              and meet the applicable legal
              purchasing age.
            </span>

          </label>

          <button
            className="whatsapp-button full-width"
            disabled={checking || !adultConfirmed}
            onClick={checkout}
          >
            <MessageCircle size={22} />

            {checking
              ? "Verifying order..."
              : "Continue on WhatsApp"}
          </button>

          <p className="muted">
            Payment, delivery and final order
            confirmation will be handled
            through WhatsApp.
          </p>

        </aside>

      </div>

    </main>
  );
}