import { useEffect, useState } from "react";

import { useSearchParams } from "react-router-dom";

import {
  Wine,
  MessageCircle,
  ChevronRight,
  RefreshCw
} from "lucide-react";

import api from "../services/api";

import ProductCard from "../components/ProductCard";

import { CATEGORIES } from "../types";

import type {
  Product,
  ProductsResponse
} from "../types";

import { createContactLink } from "../utils/whatsapp";

import "../styles/home.css";

export default function Home() {

  // ======================================
  // URL PARAMETERS
  // ======================================

  const [searchParams, setSearchParams] =
    useSearchParams();

  const search =
    searchParams.get("search") || "";

  const category =
    searchParams.get("category") || "all";

  const sort =
    searchParams.get("sort") || "latest";

  const page = Math.max(
    1,
    Math.floor(
      Number(searchParams.get("page")) || 1
    )
  );

  // ======================================
  // PRODUCT STATES
  // ======================================

  const [products, setProducts] =
    useState<Product[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState(false);

  const [pages, setPages] =
    useState(0);

  const [total, setTotal] =
    useState(0);

  const [retry, setRetry] =
    useState(0);

  // ======================================
  // FETCH PRODUCTS FROM BACKEND
  // ======================================

  useEffect(() => {

    const controller = new AbortController();

    setLoading(true);
    setError(false);

    api.get<ProductsResponse>("/products", {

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

      if (controller.signal.aborted) return;

      setProducts(data.products);

      setPages(data.pagination.pages);

      setTotal(data.pagination.total);

    })

    .catch(() => {

      if (!controller.signal.aborted) {
        setError(true);
      }

    })

    .finally(() => {

      if (!controller.signal.aborted) {
        setLoading(false);
      }

    });

    return () => controller.abort();

  }, [category, page, retry, search, sort]);

  // ======================================
  // CHANGE CATEGORY
  // ======================================

  const selectCategory = (
    nextCategory: string
  ) => {

    if (category === nextCategory) return;

    setSearchParams((current) => {

      const next = new URLSearchParams(current);

      if (nextCategory === "all") {

        next.delete("category");

      } else {

        next.set("category", nextCategory);

      }

      next.delete("page");

      return next;

    });
  };

  // ======================================
  // FILTER PRODUCTS BY PRICE
  // ======================================

  const changeSort = (nextSort: string) => {

    if (sort === nextSort) return;

    setSearchParams((current) => {

      const next = new URLSearchParams(current);

      if (nextSort === "latest") {

        next.delete("sort");

      } else {

        next.set("sort", nextSort);

      }

      next.delete("page");

      return next;

    });
  };

  // ======================================
  // CHANGE PAGE
  // ======================================

  const changePage = (nextPage: number) => {

    if (nextPage < 1 || nextPage > pages) return;

    setSearchParams((current) => {

      const next = new URLSearchParams(current);

      next.set("page", String(nextPage));

      return next;

    });

    document
      .getElementById("collection")
      ?.scrollIntoView({
        behavior: "smooth"
      });
  };

  // ======================================
  // CLEAR SEARCH
  // ======================================

  const clearSearch = () => {

    setSearchParams((current) => {

      const next = new URLSearchParams(current);

      next.delete("search");

      next.delete("page");

      return next;

    });
  };

  // ======================================
  // HOMEPAGE
  // ======================================

  return (

    <main className="luxury-home">

      {/* HERO BANNER */}

      <section className="luxury-hero">

        <img
          src="/images/hero-wine.jpg"
          alt="Chrismilli promotional banner"
          className="luxury-hero-image"
          fetchPriority="high"
        />

      </section>

      {/* PRODUCT COLLECTION */}

      <section
        className="luxury-collection"
        id="collection"
      >

        {/* CATEGORY HEADING */}

        <div className="luxury-section-heading">

          <h2>Categories</h2>

        </div>

        {/* CATEGORY AND PRICE FILTERS */}

        <div className="luxury-filter-bar">

          {/* CATEGORY DROPDOWN */}

          <div className="luxury-filter-item">

            <label htmlFor="category-filter">

              Category

            </label>

            <select
              id="category-filter"
              className="luxury-filter-select"
              value={category}
              onChange={(event) =>
                selectCategory(event.target.value)
              }
            >

              <option value="all">

                All products

              </option>

              {CATEGORIES.map((item) => (

                <option
                  key={item}
                  value={item}
                >

                  {item}

                </option>

              ))}

            </select>

          </div>

          {/* PRICE FILTER DROPDOWN */}

          <div className="luxury-filter-item">

            <label htmlFor="price-filter">

              Filter by price

            </label>

            <select
              id="price-filter"
              className="luxury-filter-select"
              value={sort}
              onChange={(event) =>
                changeSort(event.target.value)
              }
            >

              <option value="latest">

                Default

              </option>

              <option value="price-low">

                Price: Low to high

              </option>

              <option value="price-high">

                Price: High to low

              </option>

            </select>

          </div>

        </div>

        {/* SEARCH RESULTS */}

        {search && (

          <div className="luxury-search-results">

            <p>

              Search results for:{" "}

              <strong>{search}</strong>

            </p>

            <button
              type="button"
              onClick={clearSearch}
            >

              Clear search

            </button>

          </div>

        )}

        {/* PRODUCT COUNT */}

        {!loading && !error && (

          <p className="luxury-results">

            Showing {products.length} of {total} products

          </p>

        )}

        {/* LOADING STATE */}

        {loading ? (

          <div
            className="luxury-product-grid"
            aria-busy="true"
            aria-label="Loading products"
          >

            {Array.from(
              { length: 8 },
              (_, index) => (

                <div
                  key={index}
                  className="luxury-skeleton"
                >

                  <div className="skeleton-image" />

                  <div className="skeleton-line" />

                  <div className="skeleton-line short" />

                </div>

              )
            )}

          </div>

        ) : error ? (

          /* ERROR STATE */

          <div className="luxury-empty">

            <p>

              Unable to load our collection.

            </p>

            <button
              type="button"
              className="luxury-add-button"
              onClick={() => {
                setRetry((value) => value + 1);
              }}
            >

              <RefreshCw size={16} />

              Try again

            </button>

          </div>

        ) : products.length === 0 ? (

          /* EMPTY STATE */

          <div className="luxury-empty">

            <Wine
              size={48}
              strokeWidth={1}
            />

            <h3>No products available</h3>

            <p>

              {search
                ? "No products match your search."
                : "Please explore another category."}

            </p>

          </div>

        ) : (

          /* PRODUCT GRID */

          <div className="luxury-product-grid">

            {products.map((product) => (

              <ProductCard
                key={product._id}
                product={product}
              />

            ))}

          </div>

        )}

        {/* PAGINATION */}

        {!loading && !error && pages > 1 && (

          <div className="luxury-pagination">

            <button
              type="button"
              disabled={page <= 1}
              onClick={() =>
                changePage(page - 1)
              }
            >

              Previous

            </button>

            <span>

              {page} of {pages}

            </span>

            <button
              type="button"
              disabled={page >= pages}
              onClick={() =>
                changePage(page + 1)
              }
            >

              Next

              <ChevronRight size={16} />

            </button>

          </div>

        )}

      </section>

      {/* FLOATING WHATSAPP BUTTON */}

      <a
        href={createContactLink()}
        className="luxury-floating-whatsapp"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Chrismilli on WhatsApp"
      >

        <MessageCircle
          size={29}
          strokeWidth={2}
        />

      </a>

    </main>

  );
}