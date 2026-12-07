
import api from "./api";

export const getAllProducts = () => {
  return api.get("/products");
};

export const getProductById = (id) => {
  return api.get(`/products/${id}`);
};

export const addProduct = (product) => {
  return api.post("/products", product);
};

export const updateProduct = (id, product) => {
  return api.put(`/products/${id}`, product);
};

export const deleteProduct = (id) => {
  return api.delete(`/products/${id}`);
};

export const uploadProductImages = (productId, images) => {
  const formData = new FormData();

  images.slice(0, 4).forEach((file, index) => {
    if (file instanceof File) {
      formData.append(`image${index + 1}`, file);
    }
  });

  return api.post(`/products/${productId}/images`, formData, {
    headers: {
      "Content-Type": undefined,
    },
  });
};

export const getProductImageUrl = (productId, imageNumber = 1) => {
  return `http://localhost:8080/api/products/${productId}/images/${imageNumber}`;
};
