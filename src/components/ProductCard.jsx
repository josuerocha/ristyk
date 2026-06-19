import React from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useFavorites } from "../context/FavoritesContext";
import "./ProductCard.css";

export const ProductCard = ({ product }) => {
  const { isFavorite, toggleFavorite } = useFavorites();

  const productId = product.identificacion || product.id;

  const active = isFavorite(productId);

  const handleFavoriteClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(product);
  };

  return (
    <div className="product-card">
      <Link
        to={`/product/${productId}`}
        aria-label={`Ver detalles de ${product.nombre}`}
      >
        <div className="product-card-media">

          {product.destacado && (
            <span className="product-card-badge">
              Destacado
            </span>
          )}

          {Number(product.stock_total) === 0 && (
            <span
              className="product-card-badge"
              style={{ backgroundColor: "var(--danger)" }}
            >
              Agotado
            </span>
          )}

          <img
            src={
              product.imagen_url ||
              "https://placehold.co/600x800?text=RISTYK"
            }
            alt={product.nombre}
            className="product-card-img"
            loading="lazy"
          />

          <button
            className={`product-card-fav-btn ${
              active ? "active" : ""
            }`}
            onClick={handleFavoriteClick}
            aria-label={
              active
                ? "Eliminar de favoritos"
                : "Agregar a favoritos"
            }
          >
            <Heart
              size={16}
              fill={active ? "currentColor" : "none"}
            />
          </button>
        </div>

        <div className="product-card-info">
          <div className="product-card-brand">
            {product.marca}
          </div>

          <h3 className="product-card-name">
            {product.nombre}
          </h3>

          <div className="product-card-price">
            ${product.precio} USD
          </div>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;