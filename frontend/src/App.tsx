import {
  BrowserRouter,
  Routes,
  Route,
  Outlet,
  Link
} from "react-router-dom";

import { Toaster } from "react-hot-toast";

import Header from "./components/Header";
import Footer from "./components/Footer";

import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";

import {
  About,
  Contact,
  FAQ
} from "./pages/Information";

import AdminLogin from "./admin/AdminLogin";
import AdminLayout from "./admin/AdminLayout";
import Dashboard from "./admin/Dashboard";
import Products from "./admin/Products";
import ProductForm from "./admin/ProductForm";

import { CartProvider } from "./context/CartContext";

function PublicLayout() {
  return (
    <>
      <Header />

      <div className="site-content">
        <Outlet />
      </div>

      <Footer />
    </>
  );
}

function NotFound() {
  return (
    <main className="empty-state">
      <h1>Page not found</h1>

      <Link
        to="/"
        className="primary-button"
      >
        Return home
      </Link>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>

      <CartProvider>

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500
          }}
        />

        <Routes>

          {/* CUSTOMER WEBSITE */}

          <Route element={<PublicLayout />}>

            <Route index element={<Home />} />

            <Route
              path="/shop"
              element={<Shop />}
            />

            <Route
              path="/product/:id"
              element={<ProductDetails />}
            />

            <Route
              path="/cart"
              element={<Cart />}
            />

            <Route
              path="/about"
              element={<About />}
            />

            <Route
              path="/contact"
              element={<Contact />}
            />

            <Route
              path="/faq"
              element={<FAQ />}
            />

            <Route
              path="*"
              element={<NotFound />}
            />

          </Route>

          {/* ADMIN LOGIN */}

          <Route
            path="/admin/login"
            element={<AdminLogin />}
          />

          {/* PROTECTED ADMIN AREA */}

          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >

            <Route
              index
              element={<Dashboard />}
            />

            <Route
              path="products"
              element={<Products />}
            />

            <Route
              path="products/new"
              element={
                <ProductForm key="new-product" />
              }
            />

            <Route
              path="products/:id/edit"
              element={
                <ProductForm key="edit-product" />
              }
            />

          </Route>

        </Routes>

      </CartProvider>

    </BrowserRouter>
  );
}