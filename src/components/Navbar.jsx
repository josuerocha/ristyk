import React, { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Search, User, Heart, ShoppingBag, Sun, Moon, Menu, X } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useFavorites } from "../context/FavoritesContext";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../hooks/useTheme";
import { supabase } from "../lib/supabase";
import "./Navbar.css";

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [searchActive, setSearchActive] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [allProducts, setAllProducts] = useState([]);

  const { cartCount } = useCart();
  const { favorites } = useFavorites();
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Fetch all products once for quick local search
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data, error } = await supabase
          .from("productos")
          .select("id, nombre, marca, precio, imagen_url");
        
        if (error) {
          console.error("Error fetching search products from Supabase:", error);
          return;
        }

        if (data) {
          const mapped = data.map((p) => {
            return {
              identificacion: p.id,
              id: p.id.toString(),
              nombre: p.nombre,
              marca: p.marca,
              precio: parseFloat(p.precio) || 0,
              imagen_url: p.imagen_url || "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=800",
            };
          });
          setAllProducts(mapped);
        }
      } catch (err) {
        console.error("Error in navbar search fetch:", err);
      }
    };

    if (searchActive) {
      fetchProducts();
    }
  }, [searchActive]);

  // Handle Search Input Change
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setSearchResults([]);
      return;
    }

    const filtered = allProducts.filter(
      (product) =>
        product.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.marca.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setSearchResults(filtered.slice(0, 5)); // Cap search dropdown to 5 results
  }, [searchQuery, allProducts]);

  const handleSearchItemClick = (productId) => {
    setSearchActive(false);
    setSearchQuery("");
    navigate(`/product/${productId}`);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim() !== "") {
      setSearchActive(false);
      navigate(`/shop?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery("");
    }
  };

  return (
    <>
      <header className={`navbar-wrapper ${scrolled ? "scrolled" : ""}`}>
        <div className="navbar-container">
          {/* Mobile Menu Icon (shown on mobile, positioned left) */}
          <button
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          {/* Links Left */}
          <nav className={`nav-menu ${mobileMenuOpen ? "active" : ""}`}>
            <li>
              <NavLink to="/" className="nav-link" onClick={() => setMobileMenuOpen(false)}>
                Inicio
              </NavLink>
            </li>
            <li>
              <NavLink to="/shop" className="nav-link" onClick={() => setMobileMenuOpen(false)}>
                Shop
              </NavLink>
            </li>
            <li>
              <NavLink to="/shop?filter=brands" className="nav-link" onClick={() => setMobileMenuOpen(false)}>
                Marcas
              </NavLink>
            </li>
            <li>
              <NavLink to="/shop?filter=new" className="nav-link" onClick={() => setMobileMenuOpen(false)}>
                Nuevos
              </NavLink>
            </li>
            <li>
              <NavLink to="/favorites" className="nav-link" onClick={() => setMobileMenuOpen(false)}>
                Favoritos
              </NavLink>
            </li>
          </nav>

          {/* Logo Center */}
          <div className="nav-logo-container">
            <Link to="/" className="nav-logo">
              Ristyk
            </Link>
          </div>

          {/* Icons Right */}
          <div className="nav-icons">
            {/* Theme Toggle */}
            <button className="nav-icon-btn" onClick={toggleTheme} aria-label="Toggle Theme">
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Search Toggle */}
            <button className="nav-icon-btn" onClick={() => setSearchActive(true)} aria-label="Open Search">
              <Search size={18} />
            </button>

            {/* User Profile */}
            <Link to={user ? "/profile" : "/login"} className="nav-icon-btn" aria-label="User Account">
              <User size={18} />
            </Link>

            {/* Favorites */}
            <Link to="/favorites" className="nav-icon-btn" aria-label="Favorites list">
              <Heart size={18} />
              {favorites.length > 0 && <span className="icon-badge">{favorites.length}</span>}
            </Link>

            {/* Shopping Cart */}
            <Link to="/cart" className="nav-icon-btn" aria-label="Cart">
              <ShoppingBag size={18} />
              {cartCount > 0 && <span className="icon-badge">{cartCount}</span>}
            </Link>
          </div>
        </div>
      </header>

      {/* Overlay Search Panel */}
      <div className={`search-overlay ${searchActive ? "active" : ""}`}>
        <button
          className="search-close-btn"
          onClick={() => {
            setSearchActive(false);
            setSearchQuery("");
          }}
          aria-label="Close Search"
        >
          <X size={32} />
        </button>

        <form onSubmit={handleSearchSubmit} className="search-box">
          <input
            type="text"
            className="search-input"
            placeholder="Buscar marcas, productos, categorías..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoFocus={searchActive}
          />
        </form>

        {searchResults.length > 0 && (
          <div className="search-results-preview">
            {searchResults.map((product) => (
              <div
                key={product.identificacion || product.id}
                className="search-item"
                onClick={() => handleSearchItemClick(product.identificacion || product.id)}
                style={{ cursor: "pointer" }}
              >
                <img src={product.imagen_url} alt={product.nombre} className="search-item-img" />
                <div className="search-item-details">
                  <h4>{product.nombre}</h4>
                  <p>{product.marca} — ${product.precio} USD</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};
