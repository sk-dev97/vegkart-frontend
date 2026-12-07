import { useEffect, useState } from "react";
import { getAllProducts } from "../api/productService";
import ProductGrid from "./ProductGrid";

export default function DatabaseProducts({ category = "all" }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await getAllProducts();
        setProducts(response.data);
      } catch (err) {
        console.error("Product fetch failed:", err);
        setError("Unable to load products. Please check your backend.");
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  const filteredProducts =
    category.toLowerCase() === "all"
      ? products
      : products.filter(
          (product) =>
            product.category?.toLowerCase() === category.toLowerCase()
        );

  if (loading) return <p>Loading products...</p>;

  if (error) return <p role="alert">{error}</p>;

  if (filteredProducts.length === 0) {
    return <p>No products available in this category yet.</p>;
  }

  return <ProductGrid products={filteredProducts} />;
}