export type CartProduct = {
  id: number;
  name: string;
  category: string;
  brand: string;
  price: number;
  stock: number;
};

export type CartItem = CartProduct & {
  quantity: number;
};

const CART_STORAGE_KEY = 'ai-smart-bazaar-cart';

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const item = value as Record<string, unknown>;
  return Number.isInteger(item.id)
    && typeof item.name === 'string'
    && typeof item.category === 'string'
    && typeof item.brand === 'string'
    && typeof item.price === 'number'
    && Number.isFinite(item.price)
    && typeof item.stock === 'number'
    && Number.isInteger(item.stock)
    && item.stock >= 0
    && typeof item.quantity === 'number'
    && Number.isInteger(item.quantity)
    && item.quantity > 0;
}

function saveCartItems(items: CartItem[]): void {
  window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
}

export function getCartItems(): CartItem[] {
  const storedItems = window.localStorage.getItem(CART_STORAGE_KEY);
  if (!storedItems) {
    return [];
  }

  const parsedItems: unknown = JSON.parse(storedItems);
  if (!Array.isArray(parsedItems) || !parsedItems.every(isCartItem)) {
    throw new Error('Saved cart data is invalid. Remove it from browser storage to continue.');
  }

  return parsedItems;
}

export function addCartItem(product: CartProduct): { items: CartItem[]; added: boolean } {
  const items = getCartItems();
  const existingItem = items.find((item) => item.id === product.id);

  if (product.stock < 1 || (existingItem && existingItem.quantity >= product.stock)) {
    return { items, added: false };
  }

  const updatedItems = existingItem
    ? items.map((item) => (
      item.id === product.id
        ? { ...product, quantity: existingItem.quantity + 1 }
        : item
    ))
    : [...items, { ...product, quantity: 1 }];

  saveCartItems(updatedItems);
  return { items: updatedItems, added: true };
}

export function setCartItemQuantity(productId: number, quantity: number): CartItem[] {
  const items = getCartItems();
  const item = items.find((cartItem) => cartItem.id === productId);

  if (!item) {
    throw new Error('This product is no longer in your cart.');
  }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > item.stock) {
    throw new Error(`Quantity must be between 1 and ${item.stock}.`);
  }

  const updatedItems = items.map((cartItem) => (
    cartItem.id === productId ? { ...cartItem, quantity } : cartItem
  ));
  saveCartItems(updatedItems);
  return updatedItems;
}

export function removeCartItem(productId: number): CartItem[] {
  const updatedItems = getCartItems().filter((item) => item.id !== productId);
  saveCartItems(updatedItems);
  return updatedItems;
}
