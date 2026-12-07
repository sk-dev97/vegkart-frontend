
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Leaf,
  Truck,
  ShieldCheck,
  Heart,
} from "lucide-react";
import { getAllProducts } from "../api/productService";
import ProductGrid from "../components/ProductGrid.jsx";

const categories = [
  {
    name: "Fresh Vegetables",
    description: "Everyday greens and garden favourites.",
    path: "/vegetables",
    image:
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=85",
  },
  {
    name: "Sweet Fruits",
    description: "Colourful fruits for every day.",
    path: "/fruits",
    image:
      "https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=800&q=85",
  },
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchProducts() {
      setLoading(true);
      setError("");

      try {
        const response = await getAllProducts();

        if (!cancelled) {
          setProducts(
            Array.isArray(response.data) ? response.data : []
          );
        }
      } catch (err) {
        console.error("Failed to fetch homepage products:", err);

        if (!cancelled) {
          setError("Unable to load products from the database.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  const bestSellers = products.filter(
    (product) => product.featured === true
  );

  return (
    <main>
      <section className="home-hero">
        <div className="container home-hero-content">
          <div className="home-hero-copy">
            <span className="hero-eyebrow">
              <Leaf size={16} /> FRESHNESS FOR YOUR FAMILY
            </span>

            <h1>
              Fresh from the market.
              <span> Straight to your home.</span>
            </h1>

            <p>
              Shop your everyday vegetables and fruits with VegKart.
              Fresh favourites, fair prices, and a simpler way to shop.
            </p>

            <div className="home-hero-actions">
              <Link to="/vegetables" className="button button-primary">
                Shop Vegetables <ArrowRight size={18} />
              </Link>

              <Link to="/fruits" className="button button-secondary">
                Explore Fruits
              </Link>
            </div>

            <div className="hero-trust">
              <span>
                <ShieldCheck size={17} /> Carefully selected
              </span>
              <span>
                <Heart size={17} /> Shop with care
              </span>
            </div>
          </div>

          <div className="home-hero-image">
            <img
              src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=90"
              alt="A colourful selection of fresh vegetables and fruits"
            />

            <div className="hero-floating-card">
              <Leaf size={22} />
              <div>
                <strong>Fresh choices</strong>
                <span>For everyday cooking</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container home-benefits">
        <article>
          <Leaf size={25} />
          <div>
            <h3>Fresh Favourites</h3>
            <p>Choose produce for your daily meals.</p>
          </div>
        </article>

        <article>
          <Truck size={25} />
          <div>
            <h3>Convenient Shopping</h3>
            <p>Browse and add products with ease.</p>
          </div>
        </article>

        <article>
          <ShieldCheck size={25} />
          <div>
            <h3>Clear Pricing</h3>
            <p>See prices and units before you buy.</p>
          </div>
        </article>
      </section>

      <section className="container home-section">
        <div className="home-section-heading">
          <div>
            <span className="eyebrow">SHOP BY CATEGORY</span>
            <h2>What are you craving today?</h2>
          </div>
        </div>

        <div className="category-card-grid">
          {categories.map((category) => (
            <Link
              to={category.path}
              className="home-category-card"
              key={category.path}
            >
              <img
                src={category.image}
                alt=""
                loading="lazy"
              />

              <div className="category-card-overlay">
                <span>{category.name}</span>
                <p>{category.description}</p>

                <span className="category-explore">
                  Explore <ArrowRight size={17} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="container home-section">
        <div className="home-section-heading">
          <div>
            <span className="eyebrow">CUSTOMER FAVOURITES</span>
            <h2>Best sellers</h2>
            <p>Popular picks for your shopping basket.</p>
          </div>

          <Link to="/vegetables" className="home-text-link">
            Shop all products <ArrowRight size={17} />
          </Link>
        </div>

        {loading ? (
          <p>Loading products from the database...</p>
        ) : error ? (
          <div className="search-empty-state">
            <h2>Couldn't load products</h2>
            <p>{error}</p>

            <button
              type="button"
              className="button button-primary"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        ) : bestSellers.length > 0 ? (
          <ProductGrid products={bestSellers} />
        ) : (
          <div className="search-empty-state">
            <h2>No featured products yet</h2>
            <p>
              Add a product and mark it as featured to show it here.
            </p>

            <Link to="/vegetables" className="button button-primary">
              Browse Products
            </Link>
          </div>
        )}
      </section>

      <section className="container home-promo-section">
        <div className="home-promo-banner">
          <div>
            <span className="eyebrow">MAKE EVERY MEAL COLOURFUL</span>
            <h2>Good food starts with fresh ingredients.</h2>
            <p>
              Explore a variety of vegetables and fruits for your kitchen.
            </p>

            <Link to="/fruits" className="button button-primary">
              Find Your Favourites <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
