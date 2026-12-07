
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, MapPin, ShoppingBasket } from "lucide-react";
import { useCart } from "../context/CartContext.jsx";

export default function Checkout() {
  const { cartItems, cartTotal } = useCart();
  const [customer, setCustomer] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
  });
  const [message, setMessage] = useState("");

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  function handleChange(event) {
    const { name, value } = event.target;

    setCustomer((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    setMessage(
      "Your details are valid. Order placement will be enabled after the backend is connected. No order has been placed."
    );
  }

  if (cartItems.length === 0) {
    return (
      <main className="container page-content">
        <div className="empty-state">
          <ShoppingBasket size={42} />
          <h1>Your cart is empty</h1>
          <p>Add products before proceeding to checkout.</p>
          <Link to="/vegetables" className="button button-primary">
            Start Shopping
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container page-content checkout-page">
      <Link to="/cart" className="checkout-back">
        <ArrowLeft size={17} />
        Back to Cart
      </Link>

      <span className="eyebrow">ALMOST THERE</span>
      <h1>Checkout</h1>
      <p>Enter your details and delivery address.</p>

      <div className="checkout-layout">
        <form
          className="checkout-form"
          onSubmit={handleSubmit}
        >
          <h2>
            <MapPin size={20} />
            Delivery Details
          </h2>

          <div className="auth-name-row">
            <label className="auth-label">
              First Name
              <input
                className="customer-input"
                name="firstName"
                value={customer.firstName}
                onChange={handleChange}
                required
              />
            </label>

            <label className="auth-label">
              Last Name
              <input
                className="customer-input"
                name="lastName"
                value={customer.lastName}
                onChange={handleChange}
                required
              />
            </label>
          </div>

          <label className="auth-label">
            Email Address
            <input
              className="customer-input"
              type="email"
              name="email"
              value={customer.email}
              onChange={handleChange}
              required
            />
          </label>

          <label className="auth-label">
            Phone Number
            <input
              className="customer-input"
              type="tel"
              name="phone"
              value={customer.phone}
              onChange={handleChange}
              pattern="[0-9]{10}"
              maxLength={10}
              title="Enter a 10-digit phone number"
              required
            />
          </label>

          <label className="auth-label">
            Delivery Address
            <textarea
              className="customer-input"
              name="address"
              value={customer.address}
              onChange={handleChange}
              rows={3}
              required
            />
          </label>

          <div className="auth-name-row">
            <label className="auth-label">
              City
              <input
                className="customer-input"
                name="city"
                value={customer.city}
                onChange={handleChange}
                required
              />
            </label>

            <label className="auth-label">
              PIN Code
              <input
                className="customer-input"
                name="pincode"
                value={customer.pincode}
                onChange={handleChange}
                pattern="[0-9]{6}"
                maxLength={6}
                title="Enter a 6-digit PIN code"
                required
              />
            </label>
          </div>

          <button
            type="submit"
            className="button button-primary"
          >
            Validate Delivery Details
          </button>

          {message && (
            <p role="status" className="checkout-status">
              {message}
            </p>
          )}

          <p className="checkout-note">
            Order submission and payment are not enabled yet.
            Your details are not saved to a database.
          </p>
        </form>

        <aside className="checkout-summary">
          <h2>Order Summary</h2>

          {cartItems.map((item) => (
            <div className="checkout-product" key={item.id}>
              <div>
                <strong>{item.name}</strong>
                <p>
                  Quantity: {item.quantity} {item.unit || ""}
                </p>
              </div>

              <strong>
                ₹{formatPrice(Number(item.price) * item.quantity)}
              </strong>
            </div>
          ))}

          <div className="cart-total">
            <span>Subtotal</span>
            <strong>₹{formatPrice(cartTotal)}</strong>
          </div>

          <p className="checkout-note">
            Delivery charges will be calculated when delivery
            pricing is implemented.
          </p>
        </aside>
      </div>
    </main>
  );
}
