import { useEffect, useState } from "react";

import {
  getAllProducts,
  deleteProduct,
} from "../../services/productService";

export default function ProductTable({ refresh }) {
  const [products, setProducts] = useState([]);

  const loadProducts = async () => {
    const data = await getAllProducts();
    setProducts(data);
  };

  useEffect(() => { getAllProducts().then(setProducts).catch(() => {}); }, [refresh]);

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Delete this product?"
    );

    if (!confirmDelete) return;

    try {
      await deleteProduct(id);
      loadProducts();
    } catch (error) {
      console.error("Error deleting product:", error);
      alert("Failed to delete product.");
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow p-8 mt-10">
      <h2 className="text-3xl font-semibold mb-8">
        All Products
      </h2>

      {products.length === 0 ? (
        <p>No products added yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-4">Image</th>
                <th className="text-left">Name</th>
                <th className="text-left">Category</th>
                <th className="text-left">Price</th>
                <th className="text-left">Stock</th>
                <th className="text-left">Action</th>
              </tr>
            </thead>

            <tbody>
              {products.map((product) => (
                <tr
                  key={product.id}
                  className="border-b"
                >
                  <td className="py-4">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-20 h-20 object-cover rounded-xl"
                    />
                  </td>

                  <td>{product.name}</td>

                  <td>{product.category}</td>

                  <td>₹{product.price}</td>

                  <td>{product.stock}</td>

                  <td>
                    <button
                      onClick={() =>
                        handleDelete(product.id)
                      }
                      className="text-red-600 font-medium hover:text-red-800"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}