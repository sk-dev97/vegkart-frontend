
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Leaf } from "lucide-react";
import { getAllProducts } from "../api/productService";
import ProductGrid from "../components/ProductGrid.jsx";

export default function Vegetables() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchVegetables() {
      setLoading(true);
      setError("");

      try {
        const response = await getAllProducts();

        if (!cancelled) {
          const allProducts = Array.isArray(response.data)
            ? response.data
            : [];

          const vegetables = allProducts.filter((product) =>
            (product.category || "")
              .toLowerCase()
              .includes("vegetable")
          );

          setProducts(vegetables);
        }
      } catch (err) {
        console.error("Failed to fetch vegetables:", err);

        if (!cancelled) {
          setError(
            "Unable to load vegetables. Please check that the backend is running."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchVegetables();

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
              <Leaf size={16} /> FRESH FROM THE MARKET
            </span>

            <h1>
              Fresh Vegetables.
              <span> Goodness in every meal.</span>
            </h1>

            <p>
              Discover fresh vegetables for your everyday cooking.
              Browse our available products and their prices.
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
            <span className="eyebrow">FRESH PICKS</span>
            <h2>Our Vegetables</h2>
            <p>Fresh choices available in our store.</p>
          </div>
        </div>

        {loading ? (
          <p>Loading vegetables from the database...</p>
        ) : error ? (
          <div className="search-empty-state">
            <h2>Couldn't load vegetables</h2>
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
