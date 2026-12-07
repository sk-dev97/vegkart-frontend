
import { Link } from "react-router-dom";
import {
  Package,
  ShoppingBasket,
  ArrowRight,
  CalendarDays,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
} from "lucide-react";

function getStatusIcon(status) {
  switch (status?.toLowerCase()) {
    case "delivered":
      return <CheckCircle2 size={17} />;
    case "shipped":
    case "out for delivery":
      return <Truck size={17} />;
    case "cancelled":
      return <XCircle size={17} />;
    default:
      return <Clock size={17} />;
  }
}

export default function Orders() {
  // Real orders will be loaded from the backend API later.
  const orders = [];

  return (
    <main className="customer-page">
      <section className="customer-card orders-card">
        <p className="auth-eyebrow">YOUR VEGKART ACCOUNT</p>
        <h1>My Orders</h1>
        <p>
          Track your purchases and revisit your order history.
        </p>

        {orders.length === 0 ? (
          <div className="orders-empty">
            <div className="customer-avatar">
              <Package size={38} />
            </div>

            <h2>No orders yet</h2>

            <p>
              When you place an order, its details and delivery
              updates will appear here.
            </p>

            <Link
              to="/vegetables"
              className="button button-primary"
            >
              <ShoppingBasket size={18} />
              Start Shopping
              <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <article
                key={order.id}
                className="customer-order"
              >
                <div className="customer-order-header">
                  <div>
                    <span className="order-label">ORDER NUMBER</span>
                    <h2>#{order.id}</h2>
                  </div>

                  <span
                    className={`order-status order-status-${order.status
                      ?.toLowerCase()
                      .replaceAll(" ", "-")}`}
                  >
                    {getStatusIcon(order.status)}
                    {order.status}
                  </span>
                </div>

                <div className="customer-order-date">
                  <CalendarDays size={17} />
                  {order.date
                    ? new Date(order.date).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })
                    : "Date unavailable"}
                </div>

                <div className="customer-order-items">
                  {(order.items || []).map((item, index) => (
                    <div
                      key={item.id ?? `${order.id}-${index}`}
                      className="customer-order-item"
                    >
                      <span>{item.name}</span>
                      <span>
                        {item.quantity} × ₹
                        {Number(item.price).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="customer-order-total">
                  <span>Order Total</span>
                  <strong>
                    ₹{Number(order.total ?? 0).toFixed(2)}
                  </strong>
                </div>
              </article>
            ))}
          </div>
        )}

        <Link to="/profile" className="customer-orders-link">
          <Package size={19} />
          Back to My Profile
        </Link>
      </section>
    </main>
  );
}
