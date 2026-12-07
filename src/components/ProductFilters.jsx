
export default function ProductFilters({
  category,
  setCategory,
  sort,
  setSort,
  maxPrice,
  setMaxPrice,
}) {
  return (
    <section className="product-filters">
      <label>
        Category
        <select value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="all">All categories</option>
          <option value="vegetables">Vegetables</option>
          <option value="fruits">Fruits</option>
        </select>
      </label>

      <label>
        Sort by
        <select value={sort} onChange={(event) => setSort(event.target.value)}>
          <option value="default">Recommended</option>
          <option value="low-high">Price: Low to High</option>
          <option value="high-low">Price: High to Low</option>
          <option value="rating">Highest Rated</option>
          <option value="name">Name: A to Z</option>
        </select>
      </label>

      <label>
        Maximum price: ₹{maxPrice}
        <input
          type="range"
          min="25"
          max="200"
          step="5"
          value={maxPrice}
          onChange={(event) => setMaxPrice(Number(event.target.value))}
        />
      </label>
    </section>
  );
}
