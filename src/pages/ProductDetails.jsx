
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Heart,
  ShoppingCart,
  Star,
  ArrowLeft,
  CheckCircle,
  ImageOff,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { getProductById } from "../api/productService";
import { useCart } from "../context/CartContext.jsx";

const API_BASE_URL = "http://localhost:8080/api";

export default function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [favourite, setFavourite] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedImage, setSelectedImage] = useState(1);
  const [failedImages, setFailedImages] = useState([]);

  useEffect(() => {
    let cancelled = false;

    async function fetchProduct() {
      setLoading(true);
      setError("");
      setProduct(null);
      setQuantity(1);
      setMessage("");
      setSelectedImage(1);
      setFailedImages([]);

      try {
        const response = await getProductById(id);

        if (!cancelled) {
          setProduct(response.data);
        }
      } catch (err) {
        console.error("Failed to fetch product:", err);

        if (!cancelled) {
          setError(
            err.response?.status === 404
              ? "This product was not found."
              : "Unable to load the product. Please check your backend connection."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchProduct();

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (!product) return;

    try {
      const saved = JSON.parse(
        localStorage.getItem("vegkart-favourites") || "[]"
      );

      setFavourite(
        saved.some(
          (savedId) => String(savedId) === String(product.id)
        )
      );
    } catch {
      setFavourite(false);
    }
  }, [product]);

  if (loading) {
    return (
      <main className="container page-content">
        <p>Loading product details...</p>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="container page-content">
        <h1>{error || "Product not found"}</h1>
        <Link to="/vegetables" className="button button-primary">
          Browse Products
        </Link>
      </main>
    );
  }

  // Get all saved product images from the backend.
  const images = [1, 2, 3, 4]
    .filter((number) => product[`image${number}Name`])
    .map((number) => ({
      number,
      url: `${API_BASE_URL}/products/${product.id}/images/${number}`,
      name: product[`image${number}Name`],
    }));

  // Support older products that use a normal image URL.
  const legacyImage = product.imageUrl || product.image || "";

  // Find the selected image, even if image numbers are not consecutive.
  const selectedIndex = Math.max(
    0,
    images.findIndex((image) => image.number === selectedImage)
  );

  const selectedSavedImage = images[selectedIndex];

  const currentImageUrl = selectedSavedImage
    ? selectedSavedImage.url
    : legacyImage;

  const currentImageFailed =
    !currentImageUrl || failedImages.includes(currentImageUrl);

  // Move to the previous saved image.
  function showPreviousImage() {
    if (images.length <= 1) return;

    const previousIndex =
      (selectedIndex - 1 + images.length) % images.length;

    setSelectedImage(images[previousIndex].number);
  }

  // Move to the next saved image.
  function showNextImage() {
    if (images.length <= 1) return;

    const nextIndex = (selectedIndex + 1) % images.length;

    setSelectedImage(images[nextIndex].number);
  }

  const stock = Number(product.stock ?? 0);
  const price = Number(product.price ?? 0);

  function toggleFavourite() {
    let saved = [];

    try {
      saved = JSON.parse(
        localStorage.getItem("vegkart-favourites") || "[]"
      );
    } catch {
      saved = [];
    }

    const alreadySaved = saved.some(
      (savedId) => String(savedId) === String(product.id)
    );

    const nextSaved = alreadySaved
      ? saved.filter(
          (savedId) => String(savedId) !== String(product.id)
        )
      : [...saved, product.id];

    localStorage.setItem(
      "vegkart-favourites",
      JSON.stringify(nextSaved)
    );

    setFavourite(!alreadySaved);
  }

  function handleAddToCart() {
    if (stock <= 0) {
      setMessage("This product is out of stock.");
      return;
    }

    if (quantity > stock) {
      setMessage(`Only ${stock} available.`);
      return;
    }

    const added = addToCart(product, quantity);

    if (added === false) {
      setMessage("Unable to add this product to your cart.");
      return;
    }

    setMessage(`${quantity} ${product.name} added to your cart.`);
  }

  return (
    <main className="container product-detail-page">
      <Link
        to={
          product.category?.toLowerCase() === "fruits"
            ? "/fruits"
            : "/vegetables"
        }
        className="back-link"
      >
        <ArrowLeft size={17} />
        Back to {product.category}
      </Link>

      <div className="product-detail-layout">
        <section className="product-gallery">
          {/* One main image with previous/next navigation */}
          <div className="product-main-image product-slider">
            {!currentImageFailed ? (
              <img
                key={currentImageUrl}
                src={currentImageUrl}
                alt={`${product.name} image ${
                  selectedSavedImage
                    ? selectedIndex + 1
                    : ""
                }`}
                onError={() => {
                  setFailedImages((previous) =>
                    previous.includes(currentImageUrl)
                      ? previous
                      : [...previous, currentImageUrl]
                  );
                }}
              />
            ) : (
              <div className="database-product-placeholder">
                <ImageOff size={36} />
                <span>No image available</span>
              </div>
            )}

            {/* Previous arrow */}
            {images.length > 1 && (
              <button
                type="button"
                className="product-slider-arrow product-slider-previous"
                onClick={showPreviousImage}
                aria-label="Show previous product image"
              >
                <ChevronLeft size={28} />
              </button>
            )}

            {/* Next arrow */}
            {images.length > 1 && (
              <button
                type="button"
                className="product-slider-arrow product-slider-next"
                onClick={showNextImage}
                aria-label="Show next product image"
              >
                <ChevronRight size={28} />
              </button>
            )}

            {/* Image number, such as 1 / 4 */}
            {images.length > 1 && (
              <span className="product-image-counter">
                {selectedIndex + 1} / {images.length}
              </span>
            )}

            {product.featured && (
              <span className="product-badge">
                Best Seller
              </span>
            )}
          </div>

          {/* Small thumbnails below the main image */}
          {images.length > 1 && (
            <div className="product-image-thumbnails">
              {images.map((image, index) => (
                <button
                  key={image.number}
                  type="button"
                  className={
                    selectedImage === image.number
                      ? "product-thumbnail active"
                      : "product-thumbnail"
                  }
                  onClick={() => setSelectedImage(image.number)}
                  aria-label={`View product image ${index + 1}`}
                  aria-pressed={selectedImage === image.number}
                >
                  <img
                    src={image.url}
                    alt={`${product.name} thumbnail ${index + 1}`}
                    onError={(event) => {
                      event.currentTarget.style.visibility = "hidden";
                    }}
                  />
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="product-detail-info">
          <span className="eyebrow">
            FRESH {(product.category || "PRODUCT").toUpperCase()}
          </span>

          <h1>{product.name}</h1>

          <div className="product-detail-rating">
            <span className="stars">
              <Star size={17} fill="currentColor" />
              {product.rating || "New"}
            </span>
            <span>Fresh from our store</span>
          </div>

          <p className="product-detail-price">
            ₹{price.toFixed(2)}
            <span> / {product.unit}</span>
          </p>

          <p className="product-description">
            {product.description ||
              "Fresh produce selected with care."}
          </p>

          <div className="stock-status">
            <CheckCircle size={18} />
            {stock > 0
              ? `${stock} ${product.unit} available`
              : "Currently out of stock"}
          </div>

          {Number(product.discount) > 0 && (
            <p>{product.discount}% discount</p>
          )}

          <div className="detail-quantity-row">
            <span>Quantity</span>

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
          </div>

          <p className="product-line-total">
            Subtotal:{" "}
            <strong>
              ₹{(price * quantity).toFixed(2)}
            </strong>
          </p>

          <div className="product-detail-actions">
            <button
              type="button"
              className="button button-primary detail-add-cart"
              onClick={handleAddToCart}
              disabled={stock <= 0}
            >
              <ShoppingCart size={19} />
              Add to Cart
            </button>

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
              title={
                favourite
                  ? "Remove from favourites"
                  : "Add to favourites"
              }
            >
              <Heart
                size={21}
                fill={favourite ? "currentColor" : "none"}
              />
            </button>
          </div>

          {message && (
            <p className="cart-success-message" role="status">
              {message}
            </p>
          )}

          <div className="product-promise">
            <CheckCircle size={17} />
            Fresh produce selected with care
          </div>
        </section>
      </div>

      <section className="product-reviews-section">
        <span className="eyebrow">CUSTOMER FEEDBACK</span>
        <h2>Reviews for {product.name}</h2>
        <p>No customer reviews yet.</p>
        <p className="demo-note">
          Customer reviews will be added when the review feature
          is implemented.
        </p>
      </section>
    </main>
  );
}
