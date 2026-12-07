
import { Link } from "react-router-dom";
import {
  ShoppingBasket,
  Plus,
  Minus,
  Trash2,
} from "lucide-react";
import { useCart } from "../context/CartContext.jsx";

export default function Cart() {
  const {
    cartItems,
    cartTotal,
    updateQuantity,
    removeFromCart,
  } = useCart();

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <main className="container page-content">
      <span className="eyebrow">YOUR SHOPPING</span>
      <h1>My Cart</h1>

      {cartItems.length === 0 ? (
        <div className="empty-state cart-empty">
          <ShoppingBasket size={42} />
          <h2>Your basket is waiting!</h2>
          <p>Add your favourite vegetables and fruits here.</p>

          <Link to="/vegetables" className="button button-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        <>
          <div className="cart-items">
            {cartItems.map((item) => {
              const imageUrl = item.imageUrl || item.image || "";
              const stock = Number(item.stock ?? item.quantity);

              return (
                <article className="cart-item" key={item.id}>
                  {imageUrl ? (
                    <img src={imageUrl} alt={item.name} />
                  ) : (
                    <div className="database-product-placeholder">
                      No image
                    </div>
                  )}

                  <div className="cart-item-info">
                    <h3>{item.name}</h3>

                    <p>
                      ₹{formatPrice(item.price)} / {item.unit}
                    </p>

                    <div className="quantity-control">
                      <button
                        type="button"
                        aria-label={`Decrease ${item.name} quantity`}
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                        disabled={item.quantity <= 1}
                      >
                        <Minus size={16} />
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        type="button"
                        aria-label={`Increase ${item.name} quantity`}
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                        disabled={item.quantity >= stock}
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    <button
                      type="button"
                      className="remove-item"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 size={18} />
                      Remove
                    </button>
                  </div>

                  <div className="cart-item-end">
                    <strong>
                      ₹{formatPrice(Number(item.price) * item.quantity)}
                    </strong>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="cart-summary">
            <h2>Order Summary</h2>

            <p>
              <span>Subtotal</span>
              <strong>₹{formatPrice(cartTotal)}</strong>
            </p>

            <p>
              <span>Delivery</span>
              <strong>Calculated later</strong>
            </p>

            <div className="cart-total">
              <span>Total</span>
              <strong>₹{formatPrice(cartTotal)}</strong>
            </div>

            <p className="cart-note">
              Delivery charges are not included in this total.
            </p>

           <Link
  to="/checkout"
  className="button button-primary"
>
  Proceed to Checkout
</Link>
          </div>
        </>
      )}
    </main>
  );
}
