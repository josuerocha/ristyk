import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Hero } from "../components/Hero";
import { Categories } from "../components/Categories";
import { Lookbook } from "../components/Lookbook";
import { Brands } from "../components/Brands";
import { ProductCard } from "../components/ProductCard";
import { supabase } from "../lib/supabase";

export const Home = () => {
  const [newArrivals, setNewArrivals] = useState([]);
  const [mostWanted, setMostWanted] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data, error } = await supabase
          .from("productos")
          .select("*");
        
        if (error) {
          console.error("Error loading home products:", error);
          return;
        }
        if (data) {
          // Map id to identificacion for PK mapping
          const mapped = data.map((p) => ({
            ...p,
            identificacion: p.id
          }));
          // Let's filter new arrivals as recent items and most wanted as destacado items
          setNewArrivals(mapped.slice(0, 4));
          setMostWanted(mapped.filter((p) => p.destacado).slice(0, 4));
        }
      } catch (err) {
        console.error("Error loading home products:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="home-page fade-in">
      {/* Fullscreen Video Hero */}
      <Hero />

      {/* Luxury Labels Marquee */}
      <Brands />

      {/* Staggered Categories Grid */}
      <Categories />

      {/* New Arrivals Section */}
      <section className="section-padding" style={{ borderTop: "1px solid var(--border-color)" }}>
        <div className="container">
          <div className="categories-header text-center" style={{ marginBottom: "4rem" }}>
            <p>Recién Llegado</p>
            <h2 style={{ fontSize: "2rem", letterSpacing: "0.15em" }}>New Arrivals</h2>
          </div>

          {loading ? (
            <p style={{ textAlign: "center" }}>Cargando catálogo...</p>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                gap: "2.5rem 1.5rem",
              }}
            >
              {newArrivals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          <div style={{ textAlign: "center", marginTop: "4rem" }}>
            <Link to="/shop?filter=new" className="btn-secondary">
              Ver Todo lo Nuevo
            </Link>
          </div>
        </div>
      </section>

      {/* Editorial Lookbook */}
      <Lookbook />

      {/* Most Wanted Section */}
      <section className="section-padding" style={{ backgroundColor: "var(--bg-secondary)", borderTop: "1px solid var(--border-color)", borderBottom: "1px solid var(--border-color)" }}>
        <div className="container">
          <div className="categories-header text-center" style={{ marginBottom: "4rem" }}>
            <p>Los Más Buscados</p>
            <h2 style={{ fontSize: "2rem", letterSpacing: "0.15em" }}>Most Wanted</h2>
          </div>

          {loading ? (
            <p style={{ textAlign: "center" }}>Cargando catálogo...</p>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                gap: "2.5rem 1.5rem",
              }}
            >
              {mostWanted.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          <div style={{ textAlign: "center", marginTop: "4rem" }}>
            <Link to="/shop" className="btn-primary">
              Explorar Catálogo Completo
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
export default Home;
