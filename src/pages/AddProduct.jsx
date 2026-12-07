
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ImagePlus,
  PackagePlus,
  X,
  Search,
} from "lucide-react";

import {
  addProduct,
  getProductById,
  updateProduct,
  uploadProductImages,
  getProductImageUrl,
} from "../api/productService";

const initialForm = {
  name: "",
  price: "",
  category: "Vegetables",
  unit: "kg",
  description: "",
  stock: "",
  discount: "0",
  featured: false,
};

const MAX_IMAGES = 4;
const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

const emptyImages = () =>
  Array.from({ length: MAX_IMAGES }, () => ({
    file: null,
    preview: "",
    name: "",
  }));

export default function AddProduct() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlProductId = searchParams.get("id");

  const [form, setForm] = useState(initialForm);
  const [productId, setProductId] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [images, setImages] = useState(emptyImages());

  const [savedImageUrl, setSavedImageUrl] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setError("");
    setSuccess("");
  }

  function resetImageInputs() {
    for (let index = 0; index < MAX_IMAGES; index += 1) {
      const input = document.getElementById(
        `product-image-input-${index}`
      );

      if (input) input.value = "";
    }
  }

  function resetForm() {
    setForm(initialForm);
    setProductId("");
    setEditingId(null);
    setImages(emptyImages());
    setSavedImageUrl("");
    setError("");
    setSuccess("");
    resetImageInputs();
  }

  function handleImageChange(index, event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError(`Image ${index + 1} must be 2 MB or smaller.`);
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setImages((previous) =>
        previous.map((item, itemIndex) =>
          itemIndex === index
            ? {
                file,
                preview: reader.result,
                name: file.name,
              }
            : item
        )
      );

      setError("");
      setSuccess("");
    };

    reader.onerror = () => {
      setError("Unable to read this image. Please try another.");
      event.target.value = "";
    };

    reader.readAsDataURL(file);
  }

  function removeImage(index) {
    setImages((previous) =>
      previous.map((item, itemIndex) =>
        itemIndex === index
          ? { file: null, preview: "", name: "" }
          : item
      )
    );

    if (index === 0) {
      setSavedImageUrl("");
    }

    const input = document.getElementById(
      `product-image-input-${index}`
    );

    if (input) input.value = "";

    setError("");
    setSuccess("");
  }

  async function handleLoadProduct(idToLoad = productId) {
    const id = String(idToLoad).trim();

    if (!id || !/^\d+$/.test(id) || Number(id) < 1) {
      setError("Please enter a valid product ID.");
      return;
    }

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await getProductById(id);
      const product = response.data;

      if (!product || product.id == null) {
        setError("Product not found.");
        return;
      }

      setForm({
        name: product.name || "",
        price: String(product.price ?? ""),
        category: product.category || "Vegetables",
        unit: product.unit || "kg",
        description: product.description || "",
        stock: String(product.stock ?? ""),
        discount: String(product.discount ?? "0"),
        featured: Boolean(product.featured),
      });

      const existingImage =
        product.imageUrl ||
        getProductImageUrl(product.id, 1);

      setSavedImageUrl(product.imageUrl || "");

      const loadedImages = emptyImages();

      loadedImages[0] = {
        file: null,
        preview: existingImage,
        name: "Saved main image",
      };

      setImages(loadedImages);
      setEditingId(product.id);
      setProductId(String(product.id));
      resetImageInputs();

      setSuccess(
        `Product ID ${product.id} loaded. Update its details below.`
      );
    } catch (err) {
      console.error("Error loading product:", err);

      if (err.response?.status === 404) {
        setError(`No product found with ID ${id}.`);
      } else if (err.response) {
        setError(
          `Unable to load product. Server returned status ${err.response.status}.`
        );
      } else {
        setError(
          "Cannot connect to the backend. Make sure Spring Boot is running on port 8080."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (urlProductId) {
      setProductId(urlProductId);
      handleLoadProduct(urlProductId);
    }
    // Load only when the URL product ID changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlProductId]);

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (loading) return;

    if (!form.name.trim()) {
      setError("Please enter the product name.");
      return;
    }

    if (
      form.price === "" ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) <= 0
    ) {
      setError("Enter a price greater than zero.");
      return;
    }

    if (
      form.stock === "" ||
      !Number.isInteger(Number(form.stock)) ||
      Number(form.stock) < 0
    ) {
      setError("Enter a valid whole-number stock quantity.");
      return;
    }

    if (!form.description.trim()) {
      setError("Please enter a product description.");
      return;
    }

    if (
      form.discount === "" ||
      !Number.isFinite(Number(form.discount)) ||
      Number(form.discount) < 0 ||
      Number(form.discount) > 100
    ) {
      setError("Enter a discount between 0 and 100.");
      return;
    }

    const product = {
      name: form.name.trim(),
      category: form.category,
      description: form.description.trim(),
      price: Number(form.price),
      unit: form.unit,
      stock: Number(form.stock),
      imageUrl: savedImageUrl,
      discount: Number(form.discount),
      featured: form.featured,
    };

    setLoading(true);

    let savedId = editingId;
    let productSaved = false;

    try {
      if (editingId !== null) {
        await updateProduct(editingId, product);
        productSaved = true;
      } else {
        const response = await addProduct(product);
        savedId = response.data?.id;

        if (savedId == null) {
          throw new Error(
            "The product was submitted, but the server did not return its ID."
          );
        }

        productSaved = true;
      }

      // Upload only newly selected files, not preview URLs.
      const selectedFiles = images.map((item) => item.file);

      if (selectedFiles.some((file) => file instanceof File)) {
        await uploadProductImages(savedId, selectedFiles);
      }

      setSuccess(
        editingId !== null
          ? `Product ID ${savedId} and its selected images were saved successfully!`
          : `Product and images saved successfully! Product ID: ${savedId}`
      );

      if (editingId === null) {
        setForm(initialForm);
        setProductId("");
        setEditingId(null);
        setImages(emptyImages());
        setSavedImageUrl("");
        resetImageInputs();
      }
    } catch (err) {
      console.error(
        "Error saving product or images:",
        err.response?.data || err.message
      );

      const serverMessage = err.response?.data?.message;

      if (productSaved) {
        setError(
          `Product ID ${savedId} was saved, but its image upload failed. ${
            serverMessage ||
            "Please check the image-upload request and try uploading again."
          }`
        );
      } else if (err.response) {
        setError(
          serverMessage ||
            `Unable to save the product. Server returned status ${err.response.status}.`
        );
      } else {
        setError(
          err.message ||
            "Cannot connect to the backend. Make sure Spring Boot is running on port 8080."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="add-product-page">
      <div className="add-product-heading">
        <div>
          <p className="add-product-eyebrow">VEGKART ADMIN</p>

          <h1>
            {editingId !== null
              ? "Update Product"
              : "Add a New Product"}
          </h1>

          <p>
            {editingId !== null
              ? `Editing product ID ${editingId}. Update the details below.`
              : "Add a new product or load an existing product by ID to update it."}
          </p>
        </div>

        <div className="add-product-heading-icon">
          <PackagePlus size={28} />
        </div>
      </div>

      <section className="product-form-section">
        <h2>Update Existing Product</h2>

        <p className="product-form-hint">
          Enter the ID of a product already saved in your database.
        </p>

        <div className="product-form-grid">
          <label className="product-field">
            Product ID
            <input
              type="number"
              min="1"
              value={productId}
              onChange={(event) => {
                setProductId(event.target.value);
                setError("");
                setSuccess("");
              }}
              placeholder="e.g. 5"
            />
          </label>

          <div className="product-field">
            <span>Load saved details</span>

            <button
              type="button"
              className="product-submit-button"
              onClick={() => handleLoadProduct()}
              disabled={loading}
            >
              <Search size={18} />
              {loading ? "Loading..." : "Load Product"}
            </button>
          </div>
        </div>

        {editingId !== null && (
          <p className="product-form-hint">
            Currently editing product ID: {editingId}
          </p>
        )}
      </section>

      <form className="add-product-form" onSubmit={handleSubmit}>
        <section className="product-form-section">
          <h2>Basic Information</h2>

          <p className="product-form-hint">
            Add the product name, category and description.
          </p>

          <div className="product-form-grid">
            <label className="product-field">
              Product Name *
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Fresh Tomatoes"
                required
              />
            </label>

            <label className="product-field">
              Category *
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                required
              >
                <option value="Vegetables">Vegetables</option>
                <option value="Fruits">Fruits</option>
                <option value="Leafy Greens">Leafy Greens</option>
                <option value="Herbs">Herbs</option>
                <option value="Organic">Organic</option>
                <option value="Other">Other</option>
              </select>
            </label>

            <label className="product-field product-field-full">
              Description *
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the product, freshness, origin and quality..."
                rows={4}
                required
              />
            </label>
          </div>
        </section>

        <section className="product-form-section">
          <h2>Product Images</h2>

          <p className="product-form-hint">
            Choose up to 4 images. Each image must be 2 MB or
            smaller. Selected files will be uploaded when you save.
          </p>

          <div className="product-images-grid">
            {images.map((item, index) => (
              <div className="product-image-slot" key={index}>
                <label
                  className="product-image-upload"
                  htmlFor={`product-image-input-${index}`}
                >
                  {item.preview ? (
                    <div className="product-image-preview">
                      <img
                        src={item.preview}
                        alt={`Product image ${index + 1}`}
                        onError={(event) => {
                          event.currentTarget.style.visibility = "hidden";
                        }}
                      />

                      <span className="product-image-filename">
                        {item.name || `Image ${index + 1}`}
                      </span>
                    </div>
                  ) : (
                    <div className="product-image-placeholder">
                      <ImagePlus size={30} />

                      <strong>
                        {index === 0
                          ? "Main Image"
                          : `Image ${index + 1}`}
                      </strong>

                      <span>
                        {index === 0
                          ? "Primary product photo"
                          : "Additional photo"}
                      </span>

                      <small>Click to choose</small>
                    </div>
                  )}

                  <input
                    id={`product-image-input-${index}`}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={(event) =>
                      handleImageChange(index, event)
                    }
                    hidden
                  />
                </label>

                {item.preview && (
                  <div className="product-image-actions">
                    <label
                      className="product-image-replace"
                      htmlFor={`product-image-input-${index}`}
                    >
                      Replace
                    </label>

                    <button
                      type="button"
                      className="remove-product-image"
                      onClick={() => removeImage(index)}
                      aria-label={`Remove image ${index + 1}`}
                    >
                      <X size={15} />
                      Remove
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <p className="product-form-hint">
            {images.filter((item) => item.preview).length} of{" "}
            {MAX_IMAGES} image slots selected.
          </p>
        </section>

        <section className="product-form-section">
          <h2>Pricing and Inventory</h2>

          <p className="product-form-hint">
            Set the selling price and available quantity.
          </p>

          <div className="product-form-grid">
            <label className="product-field">
              Price (₹) *
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                placeholder="e.g. 40"
                min="0.01"
                step="0.01"
                required
              />
            </label>

            <label className="product-field">
              Selling Unit *
              <select
                name="unit"
                value={form.unit}
                onChange={handleChange}
                required
              >
                <option value="kg">Kilogram (kg)</option>
                <option value="g">Gram (g)</option>
                <option value="piece">Piece</option>
                <option value="dozen">Dozen</option>
                <option value="bunch">Bunch</option>
                <option value="pack">Pack</option>
                <option value="box">Box</option>
                <option value="litre">Litre</option>
              </select>
            </label>

            <label className="product-field">
              Stock Quantity *
              <input
                type="number"
                name="stock"
                value={form.stock}
                onChange={handleChange}
                placeholder="e.g. 100"
                min="0"
                step="1"
                required
              />
            </label>

            <label className="product-field">
              Discount (%)
              <input
                type="number"
                name="discount"
                value={form.discount}
                onChange={handleChange}
                min="0"
                max="100"
                step="1"
                required
              />
            </label>
          </div>

          <label className="product-featured-option">
            <input
              type="checkbox"
              name="featured"
              checked={form.featured}
              onChange={handleChange}
            />

            <span>
              <strong>Mark as a featured product</strong>
              <small>
                Use this option for products you want to highlight.
              </small>
            </span>
          </label>
        </section>

        {error && (
          <p className="product-form-message error" role="alert">
            {error}
          </p>
        )}

        {success && (
          <p className="product-form-message success" role="status">
            {success}
          </p>
        )}

        <div className="product-form-actions">
          <button
            type="button"
            className="product-cancel-button"
            onClick={() => navigate("/")}
            disabled={loading}
          >
            Cancel
          </button>

          {editingId !== null && (
            <button
              type="button"
              className="product-cancel-button"
              onClick={resetForm}
              disabled={loading}
            >
              Cancel Update
            </button>
          )}

          <button
            type="submit"
            className="product-submit-button"
            disabled={loading}
          >
            <PackagePlus size={18} />

            {loading
              ? editingId !== null
                ? "Updating..."
                : "Saving..."
              : editingId !== null
                ? "Update Product"
                : "Save Product"}
          </button>
        </div>
      </form>
    </main>
  );
}
