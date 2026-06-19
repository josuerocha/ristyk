import React from "react";
import { Link } from "react-router-dom";
import "./Hero.css";

export const Hero = () => {
  return (
    <section className="hero-wrapper">
      {/* Autoplay looping muted video */}
      <video
        className="hero-video"
        src="https://player.vimeo.com/external/459389137.hd.mp4?s=878d65a08c5d73a763f105684dbfe0fecbb97cfd&profile_id=170&oauth2_token_id=57447761"
        autoPlay
        loop
        muted
        playsInline
      />
      
      {/* Dark overlay */}
      <div className="hero-overlay" />

      {/* Hero content */}
      <div className="hero-content">
        <h1 className="hero-title">R I S T Y K</h1>
        <p className="hero-subtitle">Luxury Streetwear Curated For The Next Generation</p>
        <div className="hero-btn-container">
          <Link to="/shop" className="hero-btn">
            Explorar Colección
          </Link>
        </div>
      </div>
    </section>
  );
};
