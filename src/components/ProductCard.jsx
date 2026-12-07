import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Heart,
  ShoppingCart,
  Star,
  Pencil,
  ImageOff,
} from "lucide-react";
import { useCart } from "../context/CartContext.jsx";

const API_BASE_URL = "http://localhost:8080/api";

export default function ProductCard({ product }) {
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [imageFailed, setImageFailed] = useState(false);

  const navigate = useNavigate();
  const { addToCart } = useCart();

  const stock = Number(product.stock ?? 0);

  // Prefer the image stored in the backend.
  // Fall back to an existing image URL if available.
  const imageUrl =
    product.image1Name
      ? `${API_BASE_URL}/products/${product.id}/images/1`
      : product.imageUrl || product.image || "";

  const [favourite, setFavourite] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("vegkart-favourites") || "[]"
      );

      return saved.includes(product.id);
    } catch {
      return false;
    }
  });

  function toggleFavourite(event) {
    event.preventDefault();
    event.stopPropagation();

    let saved = [];

    try {
      saved = JSON.parse(
        localStorage.getItem("vegkart-favourites") || "[]"
      );
    } catch {
      saved = [];
    }

    const nextSaved = saved.includes(product.id)
      ? saved.filter((id) => id !== product.id)
      : [...saved, product.id];

    localStorage.setItem(
      "vegkart-favourites",
      JSON.stringify(nextSaved)
    );

    setFavourite(nextSaved.includes(product.id));
  }

  function handleAddToCart(event) {
    event.preventDefault();
    event.stopPropagation();

    if (stock <= 0) {
      setMessage("This product is out of stock.");
      return;
    }

    if (quantity > stock) {
      setMessage(`Only ${stock} available.`);
      return;
    }

    addToCart(product, quantity);
    setMessage("Added to cart!");
  }

  function handleEditProduct() {
    navigate(`/add-product?id=${product.id}`);
  }

  return (
    <article className="product-card">
      <Link
        to={`/product/${product.id}`}
        className="product-card-link"
      >
        <div className="product-image-wrap">
          {imageUrl && !imageFailed ? (
            <img
              src={imageUrl}
              alt={product.name}
              loading="lazy"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className="database-product-placeholder">
              <ImageOff size={28} />
              <span>No image available</span>
            </div>
          )}

          {product.featured && (
            <span className="product-badge">
              Best Seller
            </span>
          )}
        </div>

        <div className="product-card-content">
          <span className="product-category">
            {product.category}
          </span>

          <h3>{product.name}</h3>

          <div className="product-card-rating">
            <Star size={15} fill="currentColor" />
            <span>{product.rating || "New"}</span>
          </div>

          <p className="product-card-price">
            ₹{Number(product.price || 0).toFixed(2)}
            <span> / {product.unit}</span>
          </p>

          {Number(product.discount) > 0 && (
            <p>{product.discount}% discount</p>
          )}
        </div>
      </Link>

      <div className="product-card-bottom">
        <div className="quantity-control">
          <button
            type="button"
            onClick={() =>
              setQuantity((value) => Math.max(1, value - 1))
            }
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
          >
            −
          </button>

          <span>{quantity}</span>

          <button
            type="button"
            onClick={() =>
              setQuantity((value) =>
                Math.min(stock, value + 1)
              )
            }
            disabled={quantity >= stock || stock <= 0}
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>

        <button
          type="button"
          className={`favourite-button ${
            favourite ? "is-favourite" : ""
          }`}
          onClick={toggleFavourite}
          aria-label={
            favourite
              ? "Remove from favourites"
              : "Add to favourites"
          }
        >
          <Heart
            size={18}
            fill={favourite ? "currentColor" : "none"}
          />
        </button>
      </div>

      <button
        type="button"
        className="button product-edit-button"
        onClick={handleEditProduct}
      >
        <Pencil size={16} />
        Edit Product
      </button>

      <button
        type="button"
        className="button button-primary product-add-button"
        onClick={handleAddToCart}
        disabled={stock <= 0}
      >
        <ShoppingCart size={17} />
        {stock <= 0 ? "Out of Stock" : "Add to Cart"}
      </button>

      {message && (
        <p className="cart-success-message" role="status">
          {message}
        </p>
      )}
    </article>
  );
}
