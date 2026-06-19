import React from "react";
import { Link } from "react-router-dom";
import { useFavorites } from "../context/FavoritesContext";
import { ProductCard } from "../components/ProductCard";
import "./Favorites.css";

export const Favorites = () => {
  const { favorites } = useFavorites();

  return (
    <div className="favorites-page fade-in">
      <div className="container">
        
        {/* Header */}
        <div className="favorites-header">
          <h1>Mis Favoritos</h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
            Tienes {favorites.length} productos guardados en tu lista
          </p>
        </div>

        {/* Grid or Empty state */}
        {favorites.length === 0 ? (
          <div className="favorites-empty">
            <h2>Tu lista de favoritos está vacía</h2>
            <p>Guarda los artículos que más te gusten haciendo clic en el icono de corazón.</p>
            <Link to="/shop" className="btn-primary">
              Explorar Catálogo
            </Link>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
              gap: "2.5rem 1.5rem",
            }}
          >
            {favorites.map((product) => (
              <ProductCard key={product.identificacion || product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default Favorites;
