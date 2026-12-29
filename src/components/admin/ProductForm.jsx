import { useState } from "react";

import { uploadImage } from "../../services/cloudinary";
import { addProduct } from "../../services/productService";

export default function ProductForm({ refreshProducts }) {
  const [loading, setLoading] = useState(false);

  const [product, setProduct] = useState({
    name: "",
    price: "",
    category: "",
    description: "",
    stock: "",
    image: null,
  });

  const handleChange = (e) => {
    setProduct({
      ...product,
      [e.target.name]: e.target.value,
    });
  };

  const handleImage = (e) => {
    setProduct({
      ...product,
      image: e.target.files[0],
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!product.image) {
      alert("Please choose an image.");
      return;
    }

    try {
      setLoading(true);

      const imageUrl = await uploadImage(product.image);

      await addProduct({
  name: product.name,
  price: Number(product.price),
  category: product.category,
  description: product.description,
  stock: Number(product.stock),
  image: imageUrl,
});

      alert("Product Added Successfully!");

      setProduct({
        name: "",
        price: "",
        category: "",
        description: "",
        stock: "",
        image: null,
      });

      document.getElementById("productImage").value = "";

      refreshProducts();

    } catch (error) {
      console.error(error);
      alert("Failed to add product.");
    }

    setLoading(false);
  };

  return (
    <div className="bg-white rounded-3xl shadow p-8">

      <h2 className="text-3xl font-semibold mb-8">
        Add Product
      </h2>

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >

        <input
          type="text"
          name="name"
          placeholder="Product Name"
          value={product.name}
          onChange={handleChange}
          className="w-full border rounded-xl p-4"
          required
        />

        <input
          type="number"
          name="price"
          placeholder="Price"
          value={product.price}
          onChange={handleChange}
          className="w-full border rounded-xl p-4"
          required
        />

        <select
          name="category"
          value={product.category}
          onChange={handleChange}
          className="w-full border rounded-xl p-4"
          required
        >
          <option value="">
            Select Category
          </option>

          <option>Earrings</option>
          <option>Bracelets</option>
          <option>Chains</option>
          <option>Rings</option>
          <option>Combo Jewelry</option>
          <option>Birthday Gifts</option>
          <option>Anniversary Gifts</option>
          <option>Bouquets</option>

        </select>

        <textarea
          rows="4"
          name="description"
          placeholder="Description"
          value={product.description}
          onChange={handleChange}
          className="w-full border rounded-xl p-4"
          required
        />

        <input
          type="number"
          name="stock"
          placeholder="Available Stock"
          value={product.stock}
          onChange={handleChange}
          className="w-full border rounded-xl p-4"
          required
        />

        <input
          id="productImage"
          type="file"
          accept="image/*"
          onChange={handleImage}
          className="w-full"
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="
            w-full
            bg-[#2f4f46]
            text-white
            py-4
            rounded-xl
            hover:bg-[#244039]
            transition
          "
        >
          {loading ? "Uploading..." : "Save Product"}
        </button>

      </form>

    </div>
  );
}