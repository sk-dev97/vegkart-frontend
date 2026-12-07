
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Heart,
  ShoppingCart,
  Trash2,
  ArrowLeft,
  ImageOff,
} from "lucide-react";

import { getAllProducts } from "../api/productService";
import { useCart } from "../context/CartContext.jsx";

const API_BASE_URL = "http://localhost:8080/api";
const FAVOURITES_KEY = "vegkart-favourites";

function readFavouriteIds() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(FAVOURITES_KEY) || "[]"
    );

    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function getProductImage(product) {
  if (product.image1Name) {
    return `${API_BASE_URL}/products/${product.id}/images/1`;
  }

  return product.imageUrl || product.image || "";
}

export default function Favourites() {
  const { addToCart } = useCart();

  const [products, setProducts] = useState([]);
  const [favouriteIds, setFavouriteIds] = useState(readFavouriteIds);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [failedImages, setFailedImages] = useState([]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getAllProducts();
      const allProducts = Array.isArray(response.data)
        ? response.data
        : [];

      const savedIds = readFavouriteIds();

      setFavouriteIds(savedIds);

      setProducts(
        allProducts.filter((product) =>
          savedIds.some(
            (savedId) => String(savedId) === String(product.id)
          )
        )
      );
    } catch (err) {
      console.error("Failed to load favourite products:", err);
      setError("Unable to load favourites. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    function refreshFavourites() {
      setFavouriteIds(readFavouriteIds());
      loadProducts();
    }

    window.addEventListener(
      "vegkart-favourites-updated",
      refreshFavourites
    );

    window.addEventListener("storage", refreshFavourites);

    return () => {
      window.removeEventListener(
        "vegkart-favourites-updated",
        refreshFavourites
      );
      window.removeEventListener("storage", refreshFavourites);
    };
  }, [loadProducts]);

  function removeFavourite(productId) {
    const updatedIds = favouriteIds.filter(
      (savedId) => String(savedId) !== String(productId)
    );

    localStorage.setItem(
      FAVOURITES_KEY,
      JSON.stringify(updatedIds)
    );

    setFavouriteIds(updatedIds);
    setProducts((current) =>
      current.filter(
        (product) => String(product.id) !== String(productId)
      )
    );

    setMessage("Product removed from favourites.");

    window.dispatchEvent(
      new Event("vegkart-favourites-updated")
    );
  }

  function handleAddToCart(product) {
    if (Number(product.stock ?? 0) <= 0) {
      setMessage(`${product.name} is currently out of stock.`);
      return;
    }

    const result = addToCart(product, 1);

    if (result === false) {
      setMessage("Unable to add this product to your cart.");
      return;
    }

    setMessage(`${product.name} added to your cart.`);
  }

  if (loading) {
    return (
      <main className="container page-content">
        <h1>My Favourites ❤️</h1>
        <p>Loading your favourite products...</p>
      </main>
    );
  }

  return (
    <main className="container favourites-page">
      <Link to="/home" className="back-link">
        <ArrowLeft size={17} />
        Continue shopping
      </Link>

      <div className="favourites-heading">
        <div>
          <span className="eyebrow">YOUR COLLECTION</span>
          <h1>
            <Heart size={29} fill="currentColor" />
            My Favourites
          </h1>
          <p>
            Your favourite fresh picks, all in one place.
          </p>
        </div>

        <span className="favourites-total">
          {products.length}{" "}
          {products.length === 1 ? "product" : "products"}
        </span>
      </div>

      {message && (
        <p className="favourites-message" role="status">
          {message}
        </p>
      )}

      {error ? (
        <div className="favourites-empty">
          <p>{error}</p>
          <button
            type="button"
            className="button button-primary"
            onClick={loadProducts}
          >
            Try Again
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="favourites-empty">
          <Heart size={54} />
          <h2>No favourites yet</h2>
          <p>
            Tap the heart on any fruit or vegetable to save it here.
          </p>
          <Link to="/vegetables" className="button button-primary">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="favourites-grid">
          {products.map((product) => {
            const imageUrl = getProductImage(product);
            const imageFailed =
              !imageUrl || failedImages.includes(imageUrl);
            const stock = Number(product.stock ?? 0);

            return (
              <article
                className="favourite-product-card"
                key={product.id}
              >
                <div className="favourite-product-image">
                  <Link
                    to={`/product/${product.id}`}
                    aria-label={`View ${product.name}`}
                  >
                    {!imageFailed ? (
                      <img
                        src={imageUrl}
                        alt={product.name}
                        onError={() =>
                          setFailedImages((previous) =>
                            previous.includes(imageUrl)
                              ? previous
                              : [...previous, imageUrl]
                          )
                        }
                      />
                    ) : (
                      <div className="favourite-image-placeholder">
                        <ImageOff size={32} />
                        <span>No image</span>
                      </div>
                    )}
                  </Link>

                  <button
                    type="button"
                    className="favourite-remove-button"
                    onClick={() => removeFavourite(product.id)}
                    aria-label={`Remove ${product.name} from favourites`}
                    title="Remove from favourites"
                  >
                    <Heart size={20} fill="currentColor" />
                  </button>
                </div>

                <div className="favourite-product-info">
                  <span className="favourite-category">
                    {product.category || "Fresh produce"}
                  </span>

                  <Link
                    to={`/product/${product.id}`}
                    className="favourite-product-name"
                  >
                    {product.name}
                  </Link>

                  <p className="favourite-product-price">
                    ₹{Number(product.price ?? 0).toFixed(2)}
                    <span> / {product.unit || "unit"}</span>
                  </p>

                  <p
                    className={
                      stock > 0
                        ? "favourite-stock in-stock"
                        : "favourite-stock out-of-stock"
                    }
                  >
                    {stock > 0
                      ? `${stock} ${product.unit || "units"} available`
                      : "Out of stock"}
                  </p>

                  <div className="favourite-product-actions">
                    <Link
                      to={`/product/${product.id}`}
                      className="button button-secondary"
                    >
                      View Product
                    </Link>

                    <button
                      type="button"
                      className="button button-primary"
                      onClick={() => handleAddToCart(product)}
                      disabled={stock <= 0}
                    >
                      <ShoppingCart size={17} />
                      Add to Cart
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
