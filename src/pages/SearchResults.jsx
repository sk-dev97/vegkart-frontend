
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { getAllProducts } from "../api/productService";
import ProductGrid from "../components/ProductGrid.jsx";

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const query = (searchParams.get("q") || "").trim();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchProducts() {
      setLoading(true);
      setError("");

      try {
        // Fetch products from Spring Boot using Axios.
        const response = await getAllProducts();

        if (!cancelled) {
          setProducts(
            Array.isArray(response.data) ? response.data : []
          );
        }
      } catch (err) {
        console.error("Failed to fetch search products:", err);

        if (!cancelled) {
          setError(
            "Unable to load products. Please check your backend connection."
          );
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

  const results = products.filter((product) =>
    (product.name || "")
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  return (
    <main className="container page-content">
      <span className="eyebrow">FIND YOUR FRESH FAVOURITES</span>

      <h1>
        {query ? `Search Results for "${query}"` : "Search Products"}
      </h1>

      {!query ? (
        <div className="search-empty-state">
          <Search size={42} />
          <h2>What are you looking for?</h2>
          <p>
            Search for vegetables or fruits using the search bar above.
          </p>
          <Link to="/vegetables" className="button button-primary">
            Explore Products
          </Link>
        </div>
      ) : loading ? (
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
      ) : results.length > 0 ? (
        <>
          <p>
            Found {results.length}{" "}
            {results.length === 1 ? "product" : "products"} for "{query}".
          </p>
          <ProductGrid products={results} />
        </>
      ) : (
        <div className="search-empty-state">
          <Search size={42} />
          <h2>No products found</h2>
          <p>
            We couldn't find "{query}". Try searching for tomatoes,
            carrots, apples, bananas, or another product.
          </p>
          <Link to="/vegetables" className="button button-primary">
            Browse Vegetables
          </Link>
          <Link to="/fruits" className="button button-secondary">
            Browse Fruits
          </Link>
        </div>
      )}
    </main>
  );
}
