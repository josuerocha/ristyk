import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/Auth.css";

export const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get("redirect") || "/profile";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data, error: err } = await login(email, password);
      if (err) {
        setError(err);
      } else if (data?.user) {
        if (data.user.role === "admin") {
          navigate("/admin");
        } else {
          navigate(redirect);
        }
      }
    } catch (ex) {
      setError("Ocurrió un error inesperado. Inténtalo de nuevo.");
      console.error(ex);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page fade-in">
      <div className="auth-card">
        <div className="auth-header">
          <h1>Iniciar Sesión</h1>
          <p>Ingresa tus datos para acceder a tu cuenta RISTYK.</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="auth-error">{error}</div>}

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="correo@ejemplo.com"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <input
              type="password"
              id="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: "1rem" }}>
            {loading ? "Iniciando..." : "Ingresar"}
          </button>
        </form>

        <div style={{ marginTop: "1.5rem", fontSize: "0.75rem", color: "var(--text-muted)", borderTop: "1px solid var(--border-color)", paddingTop: "1rem" }}>
          <p style={{ fontWeight: "600", marginBottom: "0.2rem", textTransform: "uppercase" }}>Cuentas de Prueba:</p>
          <p>• Admin: <code>admin@ristyk.com</code> / Pass: <code>admin</code></p>
          <p>• Cliente: <code>user@ristyk.com</code> / Pass: <code>user</code></p>
        </div>

        <div className="auth-footer">
          ¿No tienes cuenta? <Link to="/register">Crear Cuenta</Link>
        </div>
      </div>
    </div>
  );
};
export default Login;
