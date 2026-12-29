import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { auth } from "../firebase/firebase";
import { useCart } from "../context/CartContext";
import { getAllProducts } from "../services/productService";

export default function Collections() {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = [
    "All",
    "Earrings",
    "Bracelets",
    "Chains",
    "Rings",
    "Combo Jewelry",
    "Birthday Gifts",
    "Anniversary Gifts",
    "Bouquets",
  ];

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await getAllProducts();
      setProducts(data);
    } catch (error) {
      console.error("Error loading products:", error);
      alert("Failed to load products.");
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts =
    selectedCategory === "All"
      ? products
      : products.filter(
          (product) => product.category === selectedCategory
        );

  const handleAddToCart = async (product) => {
    const user = auth.currentUser;

    if (!user) {
      navigate("/login", {
        state: {
          redirectTo: "/collections",
          pendingProduct: product,
        },
      });
      return;
    }

    const success = await addToCart(product);

    if (success) {
      alert("Added To Cart Successfully");
    } else {
      alert("Failed To Add Product");
    }
  };

  return (
    <div className="px-6 md:px-12 py-10">
      <h1 className="text-5xl font-serif mb-8">
        Our Collection
      </h1>

      {/* Category Buttons */}

      <div
        className="
          flex
          gap-3
          overflow-x-auto
          pb-4
          mb-10
        "
      >
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`
              whitespace-nowrap
              px-5
              py-3
              rounded-full
              transition

              ${
                selectedCategory === category
                  ? "bg-[#2f4f46] text-white"
                  : "bg-white text-black border"
              }
            `}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Loading */}

      {loading ? (
        <div className="text-center text-lg py-20">
          Loading products...
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center text-gray-500 text-lg py-20">
          No products available.
        </div>
      ) : (
        <div
          className="
            grid
            grid-cols-1
            sm:grid-cols-2
            lg:grid-cols-3
            gap-6
          "
        >
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="
                bg-white
                rounded-3xl
                overflow-hidden
                shadow-sm
                hover:shadow-lg
                transition
              "
            >
              <img
                src={product.image}
                alt={product.name}
                className="
                  h-72
                  w-full
                  object-cover
                "
              />

              <div className="p-4">
                <h3 className="font-medium text-lg">
                  {product.name}
                </h3>

                <p className="text-gray-500 mt-1">
                  {product.category}
                </p>

                <p className="mt-2 font-semibold text-xl">
                  ₹{product.price}
                </p>

                <button
                  onClick={() => handleAddToCart(product)}
                  className="
                    mt-4
                    w-full
                    bg-[#2f4f46]
                    text-white
                    py-3
                    rounded-full
                    hover:bg-[#244039]
                    transition
                  "
                >
                  Add To Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}