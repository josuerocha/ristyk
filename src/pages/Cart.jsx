import React from "react";
import { Link } from "react-router-dom";
import { Trash2, Plus, Minus, ArrowRight } from "lucide-react";
import { useCart } from "../context/CartContext";
import "./Cart.css";

export const Cart = () => {
  const { cartItems, updateQuantity, removeFromCart, subtotal, shipping, total } = useCart();

  return (
    <div className="cart-page fade-in">
      <div className="container">
        
        {/* Header */}
        <div className="cart-header">
          <h1>Tu Carrito</h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
            Tienes {cartItems.length} artículos en tu selección
          </p>
        </div>

        {cartItems.length === 0 ? (
          <div className="cart-empty-state">
            <h2>Tu carrito está vacío</h2>
            <p>Añade piezas exclusivas de nuestra colección para empezar a comprar.</p>
            <Link to="/shop" className="btn-primary">
              Explorar Colección
            </Link>
          </div>
        ) : (
          <div className="cart-grid">
            
            {/* Left Col: Items */}
            <div className="cart-items-list">
              {cartItems.map((item, idx) => {
                const itemId = item.product.identificacion || item.product.id;
                return (
                  <div key={`${itemId}-${item.size}`} className="cart-item">
                    <img
                      src={item.product.imagen_url || "https://placehold.co/600x800?text=RISTYK"}
                      alt={item.product.nombre}
                      className="cart-item-img"
                    />

                    <div className="cart-item-details">
                      <span className="cart-item-brand">{item.product.marca}</span>
                      <h3 className="cart-item-name">
                        <Link to={`/product/${itemId}`}>{item.product.nombre}</Link>
                      </h3>
                      <span className="cart-item-size">Talla: {item.size}</span>

                      {/* Quantity Control */}
                      <div className="quantity-control">
                        <button
                          className="qty-btn"
                          onClick={() => updateQuantity(itemId, item.size, item.quantity - 1)}
                          aria-label="Disminuir cantidad"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="qty-val">{item.quantity}</span>
                        <button
                          className="qty-btn"
                          onClick={() => updateQuantity(itemId, item.size, item.quantity + 1)}
                          aria-label="Aumentar cantidad"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>

                    {/* Actions Column */}
                    <div className="cart-item-actions">
                      <div className="cart-item-price">${(Number(item.product.precio) || 0) * item.quantity} USD</div>
                      <button
                        className="cart-remove-btn"
                        onClick={() => removeFromCart(itemId, item.size)}
                        aria-label="Eliminar producto"
                      >
                        <Trash2 size={14} /> Eliminar
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Col: Summary */}
            <aside className="cart-summary-card">
              <h2 className="summary-title">Resumen de Pedido</h2>

              <div className="summary-row">
                <span>Subtotal</span>
                <span>${subtotal} USD</span>
              </div>

              <div className="summary-row">
                <span>Envío</span>
                <span>{shipping === 0 ? "Gratuito" : `$${shipping} USD`}</span>
              </div>
              
              {shipping > 0 && (
                <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '-0.5rem', marginBottom: '1rem' }}>
                  Envío gratuito en compras superiores a $500 USD
                </p>
              )}

              <div className="summary-row total">
                <span>Total</span>
                <span>${total} USD</span>
              </div>

              <Link to="/checkout" className="btn-primary" style={{ width: "100%" }}>
                Proceder al Pago <ArrowRight size={16} style={{ marginLeft: "0.5rem" }} />
              </Link>
            </aside>

          </div>
        )}
      </div>
    </div>
  );
};
export default Cart;
