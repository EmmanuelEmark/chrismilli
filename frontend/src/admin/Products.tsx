import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import {
  Plus,
  Pencil,
  Trash2,
  Search
} from "lucide-react";

import toast from "react-hot-toast";

import api, {
  getErrorMessage
} from "../services/api";

import type { Product } from "../types";

import { formatCurrency } from "../utils/currency";

export default function Products() {
  const [products, setProducts] =
    useState<Product[]>([]);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);

  const [busy, setBusy] = useState("");

  const [error, setError] = useState("");

  const loadProducts = async () => {
    try {
      setError("");

      const { data } = await api.get(
        "/products/admin/all"
      );

      setProducts(data.products);

    } catch (error) {
      setError(getErrorMessage(error));

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProducts();
  }, []);

  const deleteProduct = async (
    product: Product
  ) => {
    const confirmed = window.confirm(
      `Permanently delete ${product.name}?`
    );

    if (!confirmed) return;

    setBusy(product._id);

    try {
      await api.delete(
        `/products/${product._id}`
      );

      setProducts((current) =>
        current.filter(
          (item) => item._id !== product._id
        )
      );

      toast.success("Product deleted");

    } catch (error) {
      toast.error(getErrorMessage(error));

    } finally {
      setBusy("");
    }
  };

  const toggleStatus = async (
    product: Product
  ) => {
    setBusy(product._id);

    try {
      const status =
        product.status === "published"
          ? "draft"
          : "published";

      const { data } = await api.patch(
        `/products/${product._id}`,
        { status }
      );

      setProducts((current) =>
        current.map((item) =>
          item._id === product._id
            ? data.product
            : item
        )
      );

      toast.success(
        status === "published"
          ? "Product published"
          : "Product unpublished"
      );

    } catch (error) {
      toast.error(getErrorMessage(error));

    } finally {
      setBusy("");
    }
  };

  const filtered = products.filter((product) =>
    `${product.name} ${product.brand} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <section className="admin-content">

      <div className="heading-row">

        <div>
          <h1>Products</h1>

          <p className="muted">
            {products.length} products in your store
          </p>
        </div>

        <Link
          to="/admin/products/new"
          className="primary-button"
        >
          <Plus size={18} />
          Add product
        </Link>

      </div>

      <div className="search-field">

        <Search size={19} />

        <input
          placeholder="Search products..."
          aria-label="Search products"
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
        />

      </div>

      {loading ? (
        <p className="empty-state">
          Loading products...
        </p>
      ) : error ? (
        <p className="empty-state">{error}</p>
      ) : (
        <div className="admin-table-wrapper">

          <table className="admin-table">

            <thead>
              <tr>
                <th>Product</th>
                <th>Bottle price</th>
                <th>Carton price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {filtered.map((product) => (
                <tr key={product._id}>

                  <td>

                    <div className="table-product">

                      {product.images[0] && (
                        <img
                          src={product.images[0].url}
                          alt={product.name}
                        />
                      )}

                      <div>
                        <strong>{product.name}</strong>
                        <small>
                          {product.category}
                        </small>
                      </div>

                    </div>

                  </td>

                  <td>
                    {formatCurrency(
                      product.bottlePrice
                    )}
                  </td>

                  <td>
                    {formatCurrency(
                      product.cartonPrice
                    )}
                  </td>

                  <td>{product.stock}</td>

                  <td>
                    <button
                      disabled={busy === product._id}
                      className={`status-button ${product.status}`}
                      onClick={() =>
                        void toggleStatus(product)
                      }
                    >
                      {product.status}
                    </button>
                  </td>

                  <td>

                    <div className="table-actions">

                      <Link
                        to={`/admin/products/${product._id}/edit`}
                        className="icon-button"
                        aria-label={`Edit ${product.name}`}
                      >
                        <Pencil size={18} />
                      </Link>

                      <button
                        className="icon-button danger-text"
                        disabled={busy === product._id}
                        aria-label={`Delete ${product.name}`}
                        onClick={() =>
                          void deleteProduct(product)
                        }
                      >
                        <Trash2 size={18} />
                      </button>

                    </div>

                  </td>

                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    No products found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>
      )}

    </section>
  );
}