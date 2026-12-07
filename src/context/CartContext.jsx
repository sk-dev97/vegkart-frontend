import {createContext,useContext,useEffect,useMemo,useState,} from "react";

const CartContext = createContext(null);

const CART_STORAGE_KEY = "vegkart-cart";

function loadCart() {
  try {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);

    if (!savedCart) return [];

    const parsedCart = JSON.parse(savedCart);

    if (!Array.isArray(parsedCart)) return [];

    return parsedCart.filter(
      (item) =>
        item &&
        item.id != null &&
        Number.isFinite(Number(item.price)) &&
        Number.isInteger(Number(item.quantity)) &&
        Number(item.quantity) > 0
    ).map((item) => ({
      ...item,
      price: Number(item.price),
      quantity: Number(item.quantity),
    }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(cartItems)
      );
    } catch (error) {
      console.error("Unable to save cart:", error);
    }
  }, [cartItems]);

  function addToCart(product, quantity = 1) {
    const requestedQuantity = Number(quantity);
    const stock = Number(product.stock ?? 0);

    if (
      !product ||
      product.id == null ||
      !Number.isInteger(requestedQuantity) ||
      requestedQuantity < 1 ||
      !Number.isFinite(Number(product.price)) ||
      stock <= 0
    ) {
      return false;
    }

    setCartItems((currentItems) => {
      const existing = currentItems.find(
        (item) => String(item.id) === String(product.id)
      );

      const currentQuantity = existing
        ? Number(existing.quantity)
        : 0;

      const nextQuantity = Math.min(
        currentQuantity + requestedQuantity,
        stock
      );

      if (existing) {
        return currentItems.map((item) =>
          String(item.id) === String(product.id)
            ? {
                ...item,
                ...product,
                price: Number(product.price),
                quantity: nextQuantity,
              }
            : item
        );
      }

      return [
        ...currentItems,
        {
          ...product,
          price: Number(product.price),
          quantity: Math.min(requestedQuantity, stock),
        },
      ];
    });

    return true;
  }

  function updateQuantity(productId, quantity) {
    const nextQuantity = Number(quantity);

    setCartItems((items) =>
      items
        .map((item) => {
          if (String(item.id) !== String(productId)) {
            return item;
          }

          if (!Number.isInteger(nextQuantity) || nextQuantity <= 0) {
            return null;
          }

          const stock = Number(item.stock ?? nextQuantity);

          return {
            ...item,
            quantity: Math.min(nextQuantity, stock),
          };
        })
        .filter(Boolean)
    );
  }

  function removeFromCart(productId) {
    setCartItems((items) =>
      items.filter(
        (item) => String(item.id) !== String(productId)
      )
    );
  }

  function clearCart() {
    setCartItems([]);
  }

  const cartCount = useMemo(
    () =>
      cartItems.reduce(
        (total, item) => total + Number(item.quantity),
        0
      ),
    [cartItems]
  );

  const cartTotal = useMemo(
    () =>
      cartItems.reduce(
        (total, item) =>
          total + Number(item.price) * Number(item.quantity),
        0
      ),
    [cartItems]
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartTotal,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
