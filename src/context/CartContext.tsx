
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

import { Product } from "@/data/homepage";

export interface CartItem {
  product: Product;
  quantity: number;
  customisation: Record<string, string>;
}

interface CartContextType {
  cart: CartItem[];
  isLoaded: boolean;
  addToCart: (
    product: Product,
    quantity: number,
    customisation: Record<string, string>
  ) => void;
  updateQuantity: (slug: string, quantity: number, customisation: Record<string, string>) => void;
  removeFromCart: (slug: string, customisation: Record<string, string>) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load cart from localStorage when the app starts
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("naqsh-cart");

      if (savedCart) {
        setCart(JSON.parse(savedCart) as CartItem[]);
      }
    } catch (error) {
      console.error("Unable to load cart:", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save cart whenever it changes
  useEffect(() => {
    if (!isLoaded) return;

    localStorage.setItem("naqsh-cart", JSON.stringify(cart));
  }, [cart, isLoaded]);

  // Add product to cart
  const addToCart = (
    product: Product,
    quantity: number,
    customisation: Record<string, string>
  ) => {
    setCart((previousCart) => {
      const existingIndex = previousCart.findIndex(
        (item) =>
          item.product.slug === product.slug &&
          JSON.stringify(item.customisation) ===
            JSON.stringify(customisation)
      );

      if (existingIndex !== -1) {
        return previousCart.map((item, index) =>
          index === existingIndex
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }

      return [
        ...previousCart,
        {
          product,
          quantity,
          customisation,
        },
      ];
    });
  };

  // Update product quantity
  const updateQuantity = (
    slug: string,
    quantity: number,
    customisation: Record<string, string>
  ) => {
    if (quantity < 1) return;

    setCart((previousCart) =>
      previousCart.map((item) =>
        item.product.slug === slug &&
        JSON.stringify(item.customisation) === JSON.stringify(customisation)
          ? { ...item, quantity }
          : item
      )
    );
  };

  // Remove product from cart
  const removeFromCart = (
    slug: string,
    customisation: Record<string, string>
  ) => {
    setCart((previousCart) =>
      previousCart.filter(
        (item) =>
          !(
            item.product.slug === slug &&
            JSON.stringify(item.customisation) === JSON.stringify(customisation)
          )
      )
    );
  };

  // Empty cart
  const clearCart = () => {
    setCart([]);
  };

  // Total number of products
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Calculate subtotal from product prices
  const cartTotal = cart.reduce((total, item) => {
    const numericPrice =
    typeof item.product.price === "number"
      ? item.product.price
      : Number(
          item.product.price.replace(/[₹,\s]/g, "")
        );

    return total + numericPrice * item.quantity;
  }, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        isLoaded,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// Custom hook to access the cart
export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
