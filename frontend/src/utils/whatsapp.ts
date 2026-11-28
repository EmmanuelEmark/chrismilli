import type { CartItem } from "../types";

import { formatCurrency } from "./currency";

const WHATSAPP_NUMBER =
  import.meta.env.VITE_WHATSAPP_NUMBER ||
  "2349037923291";

export const createWhatsAppLink = (
  items: CartItem[]
): string => {

  let total = 0;

  const lines = items.map((item, index) => {
    const isCarton =
      item.purchaseType === "carton";

    const unitPrice = isCarton
      ? item.product.cartonPrice
      : item.product.bottlePrice;

    const subtotal = unitPrice * item.quantity;

    total += subtotal;

    const bottles = isCarton
      ? item.quantity *
        item.product.bottlesPerCarton
      : item.quantity;

    const unit = isCarton
      ? item.quantity === 1
        ? "carton"
        : "cartons"
      : item.quantity === 1
        ? "bottle"
        : "bottles";

    return [
      `${index + 1}. ${item.product.name}`,
      `Size: ${item.product.bottleSize}`,
      `Quantity: ${item.quantity} ${unit}`,
      `Total bottles: ${bottles}`,
      `Unit price: ${formatCurrency(unitPrice)}`,
      `Subtotal: ${formatCurrency(subtotal)}`
    ].join("\n");
  });

  const message = [
    "Hello Chrismilli,",
    "",
    "I would like to place the following order:",
    "",
    ...lines.map((line) => `${line}\n`),
    `Order subtotal: ${formatCurrency(total)}`,
    "",
    "Please confirm availability, delivery charges and payment details.",
    "",
    "Thank you."
  ].join("\n");

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    message
  )}`;
};

export const createContactLink = (): string => {
  return `https://wa.me/${WHATSAPP_NUMBER}`;
};