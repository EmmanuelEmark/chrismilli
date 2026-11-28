import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import {
  Package,
  CheckCircle,
  FileText,
  AlertCircle,
  Star,
  Plus
} from "lucide-react";

import api from "../services/api";

import type { DashboardStats } from "../types";

export default function Dashboard() {
  const [stats, setStats] =
    useState<DashboardStats | null>(null);

  const [error, setError] = useState(false);

  useEffect(() => {

    api
      .get("/products/admin/stats")
      .then(({ data }) => setStats(data.stats))
      .catch(() => setError(true));

  }, []);

  const cards = [
    {
      name: "Total products",
      value: stats?.totalProducts,
      icon: Package
    },
    {
      name: "Published products",
      value: stats?.publishedProducts,
      icon: CheckCircle
    },
    {
      name: "Draft products",
      value: stats?.draftProducts,
      icon: FileText
    },
    {
      name: "Out of stock",
      value: stats?.outOfStock,
      icon: AlertCircle
    },
    {
      name: "Featured products",
      value: stats?.featuredProducts,
      icon: Star
    }
  ];

  return (
    <section className="admin-content">

      <div className="heading-row">

        <div>
          <span className="eyebrow">
            STORE OVERVIEW
          </span>

          <h1>Dashboard</h1>

          <p className="muted">
            Manage your Chrismilli collection.
          </p>
        </div>

        <Link
          to="/admin/products/new"
          className="primary-button"
        >
          <Plus size={19} />
          Add product
        </Link>

      </div>

      {error && (
        <p>Unable to load dashboard statistics.</p>
      )}

      <div className="stats-grid">

        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <article
              key={card.name}
              className="stat-card"
            >
              <Icon size={25} />

              <p>{card.name}</p>

              <strong>
                {card.value ?? "—"}
              </strong>

            </article>
          );
        })}

      </div>

      <div className="admin-panel">

        <h2>Product management</h2>

        <p>
          Upload products, manage your prices,
          update stock and control which products
          appear on the website.
        </p>

        <Link
          to="/admin/products"
          className="outline-button"
        >
          Manage products
        </Link>

      </div>

    </section>
  );
}