import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, ShoppingBag, LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import "./Profile.css";

export const Profile = () => {
  const { user, logout, updateProfile, isAdmin } = useAuth();
  const navigate = useNavigate();

  // Tab State
  const [activeTab, setActiveTab] = useState("account"); // account | orders

  // Form State
  const [name, setName] = useState(user?.name || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // Orders State
  const [orders, setOrders] = useState([]);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!user) {
      navigate("/login?redirect=/profile");
    }
  }, [user, navigate]);

  // Load orders
  useEffect(() => {
    if (user) {
      const loadOrders = async () => {
        try {
          const { data, error } = await supabase
            .from('pedidos')
            .select(`
              id,
              total,
              estado,
              created_at,
              detalle_pedido (
                id,
                producto_id,
                cantidad,
                precio_unitario,
                subtotal,
                productos:producto_id (
                  id,
                  nombre,
                  marca,
                  precio,
                  imagen_url
                )
              )
            `)
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

          if (error) {
            console.error("Error loading profile orders:", error);
          } else if (data) {
            // Map the database response to the structure expected by the UI template
            const userOrders = data.map((order) => ({
              id: order.id,
              date: new Date(order.created_at).toLocaleDateString(),
              status: order.estado,
              total: order.total,
              items: (order.detalle_pedido || []).map((detail) => {
                const prod = detail.productos || {};
                return {
                  product: {
                    id: prod.id,
                    identificacion: prod.id,
                    nombre: prod.nombre,
                    marca: prod.marca,
                    precio: prod.precio
                  },
                  quantity: detail.cantidad,
                  size: "U" // Default size label since size isn't stored in detail schema
                };
              })
            }));
            setOrders(userOrders);
          }
        } catch (err) {
          console.error("Error in profile load orders:", err);
        }
      };
      loadOrders();
    }
  }, [user]);

  if (!user) return null;

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password && password !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    setLoading(true);
    try {
      const { error: err } = await updateProfile(name, password);
      if (err) {
        setError(err);
      } else {
        setSuccess("Perfil actualizado correctamente");
        setPassword("");
        setConfirmPassword("");
      }
    } catch (ex) {
      setError("Error al actualizar perfil");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="profile-page fade-in">
      <div className="container">
        <div className="profile-grid">
          
          {/* Sidebar */}
          <aside className="profile-sidebar">
            <div className="profile-avatar-placeholder">
              {name ? name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
            </div>
            <h2 className="profile-username">{name || "Mi Cuenta"}</h2>
            <p className="profile-email">{user.email}</p>

            <ul className="profile-nav-menu">
              <li>
                <button
                  className={`profile-nav-btn ${activeTab === "account" ? "active" : ""}`}
                  onClick={() => setActiveTab("account")}
                >
                  <User size={16} /> Datos Personales
                </button>
              </li>
              <li>
                <button
                  className={`profile-nav-btn ${activeTab === "orders" ? "active" : ""}`}
                  onClick={() => setActiveTab("orders")}
                >
                  <ShoppingBag size={16} /> Historial Pedidos ({orders.length})
                </button>
              </li>
              {isAdmin && (
                <li>
                  <button
                    className="profile-nav-btn"
                    onClick={() => navigate("/admin")}
                    style={{ color: "var(--color-gold)", fontWeight: "600" }}
                  >
                    <ShieldCheck size={16} /> Panel de Admin
                  </button>
                </li>
              )}
              <li>
                <button
                  className="profile-nav-btn"
                  onClick={handleLogout}
                  style={{ color: "var(--danger)", borderTop: "1px solid var(--border-color)", marginTop: "1rem", paddingTop: "1rem" }}
                >
                  <LogOut size={16} /> Cerrar Sesión
                </button>
              </li>
            </ul>
          </aside>

          {/* Main Panel Content */}
          <main className="profile-content-panel">
            {activeTab === "account" && (
              <div>
                <h3 className="profile-panel-title">Datos Personales</h3>
                <form onSubmit={handleUpdateProfile} className="auth-form" style={{ maxWidth: "500px" }}>
                  {error && <div className="auth-error">{error}</div>}
                  {success && <div className="auth-error" style={{ color: "var(--success)", borderColor: "var(--success)", backgroundColor: "rgba(46, 196, 182, 0.05)" }}>{success}</div>}

                  <div className="form-group">
                    <label htmlFor="pname">Nombre Completo</label>
                    <input
                      type="text"
                      id="pname"
                      className="form-input"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="pemail">Email</label>
                    <input
                      type="email"
                      id="pemail"
                      className="form-input"
                      value={user.email}
                      disabled
                      style={{ opacity: 0.5, cursor: "not-allowed" }}
                    />
                  </div>

                  <div className="form-group" style={{ marginTop: "1rem" }}>
                    <label htmlFor="ppassword">Nueva Contraseña (Dejar en blanco para no cambiar)</label>
                    <input
                      type="password"
                      id="ppassword"
                      className="form-input"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="pconfirmPassword">Confirmar Nueva Contraseña</label>
                    <input
                      type="password"
                      id="pconfirmPassword"
                      className="form-input"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                    />
                  </div>

                  <button type="submit" className="btn-primary" disabled={loading} style={{ alignSelf: "flex-start", marginTop: "1rem" }}>
                    {loading ? "Actualizando..." : "Guardar Cambios"}
                  </button>
                </form>
              </div>
            )}

            {activeTab === "orders" && (
              <div>
                <h3 className="profile-panel-title">Historial de Pedidos</h3>
                {orders.length === 0 ? (
                  <p>Aún no has realizado ningún pedido.</p>
                ) : (
                  <div className="orders-list">
                    {orders.map((order) => (
                      <div key={order.id} className="order-item-card">
                        <div className="order-card-header">
                          <div>
                            <span className="order-id">{order.id}</span>
                            <span className="order-date"> — {order.date}</span>
                          </div>
                          <span className={`order-status-badge ${order.status.toLowerCase()}`}>
                            {order.status}
                          </span>
                        </div>

                        <div className="order-card-body">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="order-item-detail">
                              <span>
                                {item.product.nombre} ({item.size}) x{item.quantity}
                              </span>
                              <span>${(Number(item.product.precio) || 0) * item.quantity} USD</span>
                            </div>
                          ))}
                        </div>

                        <div className="order-card-footer">
                          <span>Total</span>
                          <span>${order.total} USD</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </main>

        </div>
      </div>
    </div>
  );
};
export default Profile;
