import { persistentMap } from "@nanostores/persistent";
import { computed } from "nanostores";

export interface CartItem {
  productId: number;
  name: string;
  price: number;
  image: string | null;
  quantity: number;
  slug: string;
}

export const cartItems = persistentMap<Record<string, CartItem>>(
  "jhannaglow-cart",
  {},
  {
    encode: JSON.stringify,
    decode: JSON.parse,
  }
);

export const cartCount = computed(cartItems, (items) =>
  Object.values(items).reduce((sum, item) => sum + item.quantity, 0)
);

export const cartTotal = computed(cartItems, (items) =>
  Object.values(items).reduce((sum, item) => sum + item.price * item.quantity, 0)
);

export function addToCart(item: Omit<CartItem, "quantity">, quantity = 1) {
  const key = String(item.productId);
  const existing = cartItems.get()[key];
  cartItems.setKey(key, {
    ...item,
    quantity: (existing?.quantity || 0) + quantity,
  });
}

export function removeFromCart(productId: number) {
  const items = { ...cartItems.get() };
  delete items[String(productId)];
  cartItems.set(items);
}

export function updateQuantity(productId: number, quantity: number) {
  const key = String(productId);
  const item = cartItems.get()[key];
  if (!item) return;

  if (quantity <= 0) {
    removeFromCart(productId);
    return;
  }

  cartItems.setKey(key, { ...item, quantity });
}

export function clearCart() {
  cartItems.set({});
}
