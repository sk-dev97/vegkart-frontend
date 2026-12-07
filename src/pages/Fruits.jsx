
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Leaf } from "lucide-react";
import { getAllProducts } from "../api/productService";
import ProductGrid from "../components/ProductGrid.jsx";

export default function Fruits() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchFruits() {
      setLoading(true);
      setError("");

      try {
        const response = await getAllProducts();

        if (!cancelled) {
          const allProducts = Array.isArray(response.data)
            ? response.data
            : [];

          const fruits = allProducts.filter(
            (product) =>
              (product.category || "").toLowerCase() === "fruits"
          );

          setProducts(fruits);
        }
      } catch (err) {
        console.error("Failed to fetch fruits:", err);

        if (!cancelled) {
          setError(
            "Unable to load fruits. Please check that the backend is running."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchFruits();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main>
     <section className="home-hero category-hero">
        <div className="container home-hero-content">
          <div className="home-hero-copy">
            <span className="hero-eyebrow">
              <Leaf size={16} /> NATURE'S SWEETNESS
            </span>

            <h1>
              Fresh Fruits.
              <span> Naturally delicious.</span>
            </h1>

            <p>
              Explore colourful fruits for your family.
              Check our available products, prices and selling units.
            </p>

            <div className="home-hero-actions">
              <Link to="/" className="button button-primary">
                Back to Home <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container home-section">
        <div className="home-section-heading">
          <div>
            <span className="eyebrow">SWEET AND FRESH</span>
            <h2>Our Fruits</h2>
            <p>Discover the fruits available in our store.</p>
          </div>
        </div>

        {loading ? (
          <p>Loading fruits from the database...</p>
        ) : error ? (
          <div className="search-empty-state">
            <h2>Couldn't load fruits</h2>
            <p>{error}</p>
            <button
              type="button"
              className="button button-primary"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        ) : (
          <ProductGrid products={products} />
        )}
      </section>
    </main>
  );
}
