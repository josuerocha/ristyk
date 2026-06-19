import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, ArrowLeft, CreditCard } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import "./Checkout.css";

export const Checkout = () => {
  const { cartItems, subtotal, shipping, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Shipping Form State
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  // Process states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [orderReceipt, setOrderReceipt] = useState(null);

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setError("");

    if (cartItems.length === 0) {
      setError("No tienes productos en el carrito");
      return;
    }

    setLoading(true);

    try {
      // 1. Insert order into 'pedidos'
      const { data: orderResult, error: orderErr } = await supabase
        .from('pedidos')
        .insert({
          user_id: user ? user.id : null,
          nombre_cliente: name,
          telefono: phone,
          direccion: `${address}, ${city}, ${zipCode}`,
          total: total,
          estado: 'Pendiente'
        })
        .select()
        .single();

      if (orderErr) {
        setError("Error al crear el pedido: " + orderErr.message);
        setLoading(false);
        return;
      }

      if (orderResult) {
        // 2. Insert items into 'detalle_pedido'
        const detailRows = cartItems.map((item) => {
          const prodId = item.product.identificacion || item.product.id;
          const precio = Number(item.product.precio) || 0;
          return {
            pedido_id: orderResult.id,
            producto_id: prodId,
            cantidad: item.quantity,
            precio_unitario: precio,
            subtotal: precio * item.quantity
          };
        });

        const { error: detailErr } = await supabase
          .from('detalle_pedido')
          .insert(detailRows);

        if (detailErr) {
          setError("Error al registrar los detalles del pedido: " + detailErr.message);
          // Clean up to prevent orphans
          await supabase.from('pedidos').delete().eq('id', orderResult.id);
          setLoading(false);
          return;
        }

        setOrderReceipt({
          id: orderResult.id,
          date: new Date(orderResult.created_at || Date.now()).toLocaleDateString(),
          customer: {
            name: orderResult.nombre_cliente,
            email: email,
            address: orderResult.direccion
          },
          total: orderResult.total
        });

        clearCart();
      }
    } catch (ex) {
      setError("Error al procesar el pedido. Inténtalo de nuevo.");
      console.error(ex);
    } finally {
      setLoading(false);
    }
  };

  // If order complete, show success receipt card
  if (orderReceipt) {
    return (
      <div className="checkout-page fade-in">
        <div className="checkout-success-card">
          <div className="success-icon-container">
            <Check size={36} />
          </div>

          <h1 className="success-title">Pedido Confirmado</h1>
          <p className="success-desc">
            Gracias por tu compra. Tu pedido ha sido procesado de forma prioritaria.
          </p>

          <div className="success-details">
            <div>
              <strong>ID de Pedido:</strong> {orderReceipt.id}
            </div>
            <div>
              <strong>Fecha:</strong> {orderReceipt.date}
            </div>
            <div>
              <strong>Cliente:</strong> {orderReceipt.customer.name} ({orderReceipt.customer.email})
            </div>
            <div>
              <strong>Dirección de Entrega:</strong> {orderReceipt.customer.address}
            </div>
            <div>
              <strong>Total Facturado:</strong> ${orderReceipt.total} USD
            </div>
          </div>

          <Link to="/shop" className="btn-primary" style={{ width: "100%" }}>
            Seguir Comprando
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page fade-in">
      <div className="container">
        
        {/* Back Link */}
        <Link
          to="/cart"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
            marginBottom: "3rem",
            fontSize: "0.8rem",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
          }}
        >
          <ArrowLeft size={16} /> Volver al Carrito
        </Link>

        {cartItems.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem 0" }}>
            <h2>Tu carrito está vacío</h2>
            <p style={{ margin: "2rem 0" }}>No hay artículos para realizar el pago.</p>
            <Link to="/shop" className="btn-primary">
              Volver a la Tienda
            </Link>
          </div>
        ) : (
          <div className="checkout-grid">
            
            {/* Form */}
            <div>
              <h2 className="checkout-section-title">Dirección de Envío</h2>
              <form onSubmit={handleSubmitOrder} className="checkout-form">
                {error && <div className="auth-error">{error}</div>}

                <div className="form-group">
                  <label htmlFor="cname">Nombre Completo</label>
                  <input
                    type="text"
                    id="cname"
                    className="form-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="Alexander McQueen"
                  />
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="cemail">Email</label>
                    <input
                      type="email"
                      id="cemail"
                      className="form-input"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="correo@ejemplo.com"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="cphone">Teléfono</label>
                    <input
                      type="tel"
                      id="cphone"
                      className="form-input"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      placeholder="+34 600 000 000"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="caddress">Dirección</label>
                  <input
                    type="text"
                    id="caddress"
                    className="form-input"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                    placeholder="Calle Gran Vía 12, Piso 3"
                  />
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="ccity">Ciudad</label>
                    <input
                      type="text"
                      id="ccity"
                      className="form-input"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                      placeholder="Madrid"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="czip">Código Postal</label>
                    <input
                      type="text"
                      id="czip"
                      className="form-input"
                      value={zipCode}
                      onChange={(e) => setZipCode(e.target.value)}
                      required
                      placeholder="28013"
                    />
                  </div>
                </div>

                <h2 className="checkout-section-title" style={{ marginTop: "2rem" }}>Información de Pago (Simulación)</h2>
                <div className="form-group">
                  <label htmlFor="ccard">Número de Tarjeta</label>
                  <div style={{ position: "relative" }}>
                    <input
                      type="text"
                      id="ccard"
                      className="form-input"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      required
                      placeholder="4000 1234 5678 9010"
                      style={{ paddingLeft: "3rem" }}
                    />
                    <CreditCard size={18} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="cexp">Fecha Expiración</label>
                    <input
                      type="text"
                      id="cexp"
                      className="form-input"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      required
                      placeholder="MM/YY"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="ccvv">CVV</label>
                    <input
                      type="password"
                      id="ccvv"
                      className="form-input"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      required
                      placeholder="123"
                      maxLength={4}
                    />
                  </div>
                </div>

                <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: "2rem" }}>
                  {loading ? "Procesando pedido..." : `Confirmar y Pagar $${total} USD`}
                </button>
              </form>
            </div>

            {/* Summary */}
            <aside className="checkout-summary">
              <h2 className="checkout-section-title" style={{ borderBottom: "none", marginBottom: "1rem" }}>
                Resumen del Pedido
              </h2>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {cartItems.map((item, idx) => (
                  <div key={idx} className="checkout-summary-item">
                    <div className="checkout-summary-item-name">
                      {item.product.nombre} ({item.size}) x{item.quantity}
                    </div>
                    <div className="checkout-summary-item-price">${(Number(item.product.precio) || 0) * item.quantity} USD</div>
                  </div>
                ))}
              </div>

              <div className="checkout-totals">
                <div className="checkout-total-row">
                  <span>Subtotal</span>
                  <span>${subtotal} USD</span>
                </div>
                <div className="checkout-total-row">
                  <span>Envío</span>
                  <span>{shipping === 0 ? "Gratuito" : `$${shipping} USD`}</span>
                </div>
                <div className="checkout-total-row grand-total">
                  <span>Total</span>
                  <span>${total} USD</span>
                </div>
              </div>
            </aside>

          </div>
        )}
      </div>
    </div>
  );
};
export default Checkout;
