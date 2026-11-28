import { useEffect, useState } from "react";

import { useSearchParams } from "react-router-dom";

import { Search } from "lucide-react";

import api from "../services/api";

import ProductCard from "../components/ProductCard";

import { CATEGORIES } from "../types";

import type {
  Product,
  ProductsResponse
} from "../types";

export default function Shop() {
  const [params, setParams] = useSearchParams();

  const category = params.get("category") || "all";
  const search = params.get("search") || "";
  const sort = params.get("sort") || "latest";
  const page = Math.max(
    1,
    Math.floor(Number(params.get("page")) || 1)
  );

  const [products, setProducts] =
    useState<Product[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(0);

  const changeFilter = (
    key: string,
    value: string
  ) => {
    setParams((current) => {
      const next = new URLSearchParams(current);

      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }

      if (key !== "page") {
        next.delete("page");
      }

      return next;
    });
  };

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");

    const timer = window.setTimeout(() => {

      api
        .get<ProductsResponse>("/products", {
          params: {
            category,
            search,
            sort,
            page,
            limit: 24
          },

          signal: controller.signal
        })
        .then(({ data }) => {
          setProducts(data.products);
          setTotal(data.pagination.total);
          setPages(data.pagination.pages);
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setError("Unable to load products.");
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setLoading(false);
          }
        });

    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [category, search, sort, page]);

  return (
    <main>

      <section className="page-banner">
        <span className="eyebrow gold-text">
          THE CHRISMILLI COLLECTION
        </span>

        <h1>Our collection</h1>

        <p>Discover your next favourite.</p>
      </section>

      <section className="container section">

        <div className="shop-toolbar">

          <div className="search-field">
            <Search size={20} />

            <input
              aria-label="Search products"
              placeholder="Search products..."
              value={search}
              onChange={(event) =>
                changeFilter(
                  "search",
                  event.target.value
                )
              }
            />
          </div>

          <select
            aria-label="Filter by category"
            value={category}
            onChange={(event) =>
              changeFilter(
                "category",
                event.target.value
              )
            }
          >
            <option value="all">
              All categories
            </option>

            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort products"
            value={sort}
            onChange={(event) =>
              changeFilter(
                "sort",
                event.target.value
              )
            }
          >
            <option value="latest">
              Latest products
            </option>

            <option value="price-low">
              Price: Low to high
            </option>

            <option value="price-high">
              Price: High to low
            </option>
          </select>

        </div>

        {!loading && !error && (
          <p className="results-count">
            {total} products found
          </p>
        )}

        {loading ? (
          <p className="empty-state">
            Loading products...
          </p>
        ) : error ? (
          <p className="empty-state">{error}</p>
        ) : products.length === 0 ? (
          <p className="empty-state">
            No products found.
          </p>
        ) : (
          <div className="product-grid">

            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
              />
            ))}

          </div>
        )}

        {pages > 1 && !loading && !error && (
          <div className="pagination">

            <button
              className="outline-button"
              disabled={page <= 1}
              onClick={() =>
                changeFilter(
                  "page",
                  String(page - 1)
                )
              }
            >
              Previous
            </button>

            <span>
              Page {page} of {pages}
            </span>

            <button
              className="outline-button"
              disabled={page >= pages}
              onClick={() =>
                changeFilter(
                  "page",
                  String(page + 1)
                )
              }
            >
              Next
            </button>

          </div>
        )}

      </section>

    </main>
  );
}