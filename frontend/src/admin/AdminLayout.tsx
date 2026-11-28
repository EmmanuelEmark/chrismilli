import {
  Link,
  NavLink,
  Outlet,
  useNavigate
} from "react-router-dom";

import {
  LayoutDashboard,
  Package,
  PlusCircle,
  LogOut,
  ExternalLink
} from "lucide-react";

export default function AdminLayout() {
  const navigate = useNavigate();

  const logout = () => {
    sessionStorage.removeItem(
      "chrismilli_admin_token"
    );

    navigate("/admin/login", {
      replace: true
    });
  };

  return (
    <div className="admin-layout">

      <aside className="admin-sidebar">

        <Link to="/admin" className="brand">

          <img
            src="/logo.svg"
            alt="Chrismilli"
          />

          <div>
            <strong>CHRISMILLI</strong>
            <small>ADMIN PORTAL</small>
          </div>

        </Link>

        <nav>

          <NavLink to="/admin" end>
            <LayoutDashboard size={20} />
            Dashboard
          </NavLink>

          <NavLink to="/admin/products" end>
            <Package size={20} />
            Products
          </NavLink>

          <NavLink to="/admin/products/new">
            <PlusCircle size={20} />
            Add product
          </NavLink>

          <Link to="/">
            <ExternalLink size={20} />
            View website
          </Link>

        </nav>

        <button
          className="admin-logout"
          onClick={logout}
        >
          <LogOut size={20} />
          Sign out
        </button>

      </aside>

      <main className="admin-main">

        <header className="admin-topbar">
          <strong>Store management</strong>
          <span>Administrator</span>
        </header>

        <Outlet />

      </main>
    </div>
  );
}