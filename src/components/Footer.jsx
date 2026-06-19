import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./Footer.css";

export const Footer = () => {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim() !== "") {
      setSubscribed(true);
      setEmail("");
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  return (
    <footer className="footer-wrapper">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col footer-about">
            <div className="footer-logo">Ristyk</div>
            <p>
              Luxury Streetwear Curated For The Next Generation. Colecciones exclusivas inspiradas en el
              diseño avant-garde contemporáneo y marcas hype internacionales.
            </p>
          </div>

          <div className="footer-col">
            <h3>Colecciones</h3>
            <ul className="footer-links">
              <li>
                <Link to="/shop?category=Zapatillas">Zapatillas</Link>
              </li>
              <li>
                <Link to="/shop?category=Poleras">Poleras & Hoodies</Link>
              </li>
              <li>
                <Link to="/shop?category=Pantalones">Pantalones</Link>
              </li>
              <li>
                <Link to="/shop?category=Camisas">Camisas</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>Compañía</h3>
            <ul className="footer-links">
              <li>
                <Link to="/shop">Shop Todo</Link>
              </li>
              <li>
                <Link to="/favorites">Favoritos</Link>
              </li>
              <li>
                <Link to="/profile">Mi Perfil</Link>
              </li>
              <li>
                <Link to="/admin">Admin Portal</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col footer-newsletter">
            <h3>Boletín</h3>
            <p>Suscríbete para acceder de forma prioritaria a lanzamientos exclusivos y lookbooks editoriales.</p>
            {subscribed ? (
              <p style={{ color: "var(--color-gold)", fontWeight: "500" }}>
                ¡Te has registrado con éxito!
              </p>
            ) : (
              <form onSubmit={handleSubscribe} className="newsletter-form">
                <input
                  type="email"
                  className="newsletter-input"
                  placeholder="Tu dirección de correo"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <button type="submit" className="newsletter-btn">
                  Unirse
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} RISTYK S.A. Todos los derechos reservados. Inspirado en el diseño editorial contemporáneo.</p>
          <div className="footer-socials">
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="social-link">
              Instagram
            </a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" className="social-link">
              Twitter
            </a>
            <a href="https://pinterest.com" target="_blank" rel="noreferrer" className="social-link">
              Pinterest
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
