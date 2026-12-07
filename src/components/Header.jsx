
import { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  Search,
  ShoppingBasket,
  Sun,
  Moon,
  UserRound,
  X,
  Menu,
  Package,
  ChevronDown,
  Heart,
} from "lucide-react";

import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Header() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const [favouriteCount, setFavouriteCount] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("vegkart-favourites") || "[]"
      ).length;
    } catch {
      return 0;
    }
  });

  const { isAuthenticated, customer, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem("vegkart-theme") === "dark";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode
      ? "dark"
      : "light";

    try {
      localStorage.setItem(
        "vegkart-theme",
        darkMode ? "dark" : "light"
      );
    } catch {
      // Theme still works for the current session.
    }
  }, [darkMode]);

  useEffect(() => {
    function updateFavouriteCount() {
      try {
        const saved = JSON.parse(
          localStorage.getItem("vegkart-favourites") || "[]"
        );

        setFavouriteCount(Array.isArray(saved) ? saved.length : 0);
      } catch {
        setFavouriteCount(0);
      }
    }

    updateFavouriteCount();

    // Update when localStorage changes in another browser tab.
    window.addEventListener("storage", updateFavouriteCount);

    // Update when a favourite changes within this tab.
    window.addEventListener(
      "vegkart-favourites-updated",
      updateFavouriteCount
    );

    return () => {
      window.removeEventListener("storage", updateFavouriteCount);
      window.removeEventListener(
        "vegkart-favourites-updated",
        updateFavouriteCount
      );
    };
  }, []);

  function closeMenus() {
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
  }

  function handleSearch(event) {
    event.preventDefault();

    const query = searchText.trim();

    if (!query) return;

    navigate(`/search?q=${encodeURIComponent(query)}`);
    setSearchOpen(false);
    closeMenus();
  }

  function handleLogout() {
    logout();
    closeMenus();
    navigate("/home");
  }

  return (
    <header className="site-header">
      <div className="container header-content">
        {/* Brand */}
        <Link to="/home" className="brand" onClick={closeMenus}>
          
          <span>VegKart</span>
          <ShoppingCart  size={49} />
        </Link>

        {/* Main navigation */}
        <nav
          className={`navigation ${
            mobileMenuOpen ? "navigation-open" : ""
          }`}
          id="main-navigation"
        >
          <NavLink to="/home" end onClick={closeMenus}>
            Home
          </NavLink>

          <NavLink to="/vegetables" onClick={closeMenus}>
            Vegetables
          </NavLink>

          <NavLink to="/fruits" onClick={closeMenus}>
            Fruits
          </NavLink>

          <NavLink to="/add-product" onClick={closeMenus}>
            Add Product
          </NavLink>
        </nav>

        {/* Header actions */}
        <div className="header-actions">
          {/* Search */}
          <button
            type="button"
            className="icon-button"
            aria-label={searchOpen ? "Close search" : "Open search"}
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((open) => !open)}
          >
            {searchOpen ? <X size={21} /> : <Search size={21} />}
          </button>

          {/* Favourites */}
         <Link
  to="/favourites"
  className="icon-button favourites-link"
  aria-label={`My favourites, ${favouriteCount} saved products`}
  title="My Favourites"
  onClick={closeMenus}
>
  <Heart size={21} />

  {favouriteCount > 0 && (
    <span className="cart-count">
      {favouriteCount}
    </span>
  )}
</Link>

          {/* Cart */}
          <Link
            to="/cart"
            className="cart-link"
            aria-label={`Shopping cart, ${cartCount} items`}
            onClick={closeMenus}
          >
            <ShoppingBasket size={21} />
            <span>Cart</span>

            {cartCount > 0 && (
              <span className="cart-count">{cartCount}</span>
            )}
          </Link>

          {/* Theme toggle */}
          <button
            type="button"
            className="icon-button theme-button"
            onClick={() => setDarkMode((current) => !current)}
            aria-label={
              darkMode ? "Switch to light mode" : "Switch to dark mode"
            }
            title={
              darkMode ? "Switch to light mode" : "Switch to dark mode"
            }
          >
            {darkMode ? <Sun size={21} /> : <Moon size={21} />}
          </button>

          {/* Account */}
          {isAuthenticated ? (
            <div className="header-account">
              <button
                type="button"
                className="login-link"
                aria-expanded={accountMenuOpen}
                onClick={() =>
                  setAccountMenuOpen((open) => !open)
                }
              >
                <UserRound size={18} />
                <span>{customer?.firstName || "My Account"}</span>
                <ChevronDown size={16} />
              </button>

              {accountMenuOpen && (
                <div className="account-dropdown">
                  <Link to="/profile" onClick={closeMenus}>
                    <UserRound size={18} />
                    <span>My Profile</span>
                  </Link>

                  <Link to="/orders" onClick={closeMenus}>
                    <Package size={18} />
                    <span>My Orders</span>
                  </Link>

                  <button type="button" onClick={handleLogout}>
                    <X size={18} />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="login-link"
              onClick={closeMenus}
            >
              <UserRound size={18} />
              <span>Sign Up / Login</span>
            </Link>
          )}

          {/* Mobile menu */}
          <button
            type="button"
            className="icon-button mobile-menu-button"
            aria-label={
              mobileMenuOpen ? "Close menu" : "Open menu"
            }
            aria-expanded={mobileMenuOpen}
            aria-controls="main-navigation"
            onClick={() =>
              setMobileMenuOpen((open) => !open)
            }
          >
            {mobileMenuOpen ? (
              <X size={22} />
            ) : (
              <Menu size={22} />
            )}
          </button>
        </div>
      </div>

      {/* Search panel */}
      {searchOpen && (
        <div className="search-panel">
          <form
            className="container search-form"
            onSubmit={handleSearch}
          >
            <Search size={21} />

            <input
              type="search"
              placeholder="Search vegetables and fruits..."
              value={searchText}
              onChange={(event) =>
                setSearchText(event.target.value)
              }
              autoFocus
            />

            <button
              type="submit"
              className="button button-primary"
            >
              Search
            </button>
          </form>
        </div>
      )}
    </header>
  );
}
