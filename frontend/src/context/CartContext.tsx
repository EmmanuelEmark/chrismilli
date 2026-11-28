import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import type { ReactNode } from "react";

import type {
  CartItem,
  Product,
  PurchaseType
} from "../types";

const CART_KEY = "chrismilli_cart";

interface CartContextType {
  items: CartItem[];

  addToCart: (
    product: Product,
    purchaseType: PurchaseType,
    quantity: number
  ) => boolean;

  removeFromCart: (
    productId: string,
    purchaseType: PurchaseType
  ) => void;

  updateQuantity: (
    productId: string,
    purchaseType: PurchaseType,
    quantity: number
  ) => boolean;

  clearCart: () => void;

  totalItems: number;
  totalBottles: number;
  subtotal: number;
}

const CartContext =
  createContext<CartContextType | undefined>(
    undefined
  );

// ========================================
// CALCULATE BOTTLES
// ========================================

export const getBottleCount = (
  item: CartItem
): number => {
  return item.purchaseType === "carton"
    ? item.quantity *
      item.product.bottlesPerCarton
    : item.quantity;
};

// ========================================
// RESTORE SAVED CART
// ========================================

const getSavedCart = (): CartItem[] => {
  try {
    const saved = localStorage.getItem(CART_KEY);

    const parsed: unknown = saved
      ? JSON.parse(saved)
      : [];

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(
      (item) =>
        item?.product?._id &&
        Number.isSafeInteger(item.quantity) &&
        item.quantity > 0 &&
        ["bottle", "carton"].includes(
          item.purchaseType
        )
    );
  } catch {
    return [];
  }
};

// ========================================
// CART PROVIDER
// ========================================

export function CartProvider({
  children
}: {
  children: ReactNode;
}) {
  const [items, setItems] = useState<CartItem[]>(
    getSavedCart
  );

  useEffect(() => {
    localStorage.setItem(
      CART_KEY,
      JSON.stringify(items)
    );
  }, [items]);

  // ========================================
  // ADD PRODUCT
  // ========================================

  const addToCart = (
    product: Product,
    purchaseType: PurchaseType,
    quantity: number
  ): boolean => {

    if (
      !Number.isSafeInteger(quantity) ||
      quantity < 1
    ) {
      return false;
    }

    const bottlesNeeded =
      purchaseType === "carton"
        ? quantity * product.bottlesPerCarton
        : quantity;

    const existingBottles = items
      .filter(
        (item) =>
          item.product._id === product._id
      )
      .reduce(
        (sum, item) =>
          sum +
          item.quantity *
            (item.purchaseType === "carton"
              ? product.bottlesPerCarton
              : 1),
        0
      );

    if (
      existingBottles + bottlesNeeded >
      product.stock
    ) {
      return false;
    }

    setItems((current) => {
      const existing = current.find(
        (item) =>
          item.product._id === product._id &&
          item.purchaseType === purchaseType
      );

      if (existing) {
        return current.map((item) =>
          item.product._id === product._id
            ? {
                ...item,
                product,
                quantity:
                  item.purchaseType === purchaseType
                    ? item.quantity + quantity
                    : item.quantity
              }
            : item
        );
      }

      return [
        ...current.map((item) =>
          item.product._id === product._id
            ? { ...item, product }
            : item
        ),
        {
          product,
          purchaseType,
          quantity
        }
      ];
    });

    return true;
  };

  // ========================================
  // REMOVE PRODUCT
  // ========================================

  const removeFromCart = (
    productId: string,
    purchaseType: PurchaseType
  ) => {
    setItems((current) =>
      current.filter(
        (item) =>
          !(
            item.product._id === productId &&
            item.purchaseType === purchaseType
          )
      )
    );
  };

  // ========================================
  // UPDATE QUANTITY
  // ========================================

  const updateQuantity = (
    productId: string,
    purchaseType: PurchaseType,
    quantity: number
  ): boolean => {

    if (
      !Number.isSafeInteger(quantity) ||
      quantity < 1
    ) {
      return false;
    }

    const selected = items.find(
      (item) =>
        item.product._id === productId &&
        item.purchaseType === purchaseType
    );

    if (!selected) return false;

    const updated = items.map((item) =>
      item.product._id === productId &&
      item.purchaseType === purchaseType
        ? { ...item, quantity }
        : item
    );

    const bottles = updated
      .filter(
        (item) =>
          item.product._id === productId
      )
      .reduce(
        (sum, item) =>
          sum + getBottleCount(item),
        0
      );

    if (bottles > selected.product.stock) {
      return false;
    }

    setItems(updated);

    return true;
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItems = items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const totalBottles = items.reduce(
    (sum, item) =>
      sum + getBottleCount(item),
    0
  );

  const subtotal = items.reduce(
    (sum, item) => {
      const price =
        item.purchaseType === "carton"
          ? item.product.cartonPrice
          : item.product.bottlePrice;

      return sum + price * item.quantity;
    },
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalBottles,
        subtotal
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return context;
}