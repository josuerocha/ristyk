import React from "react";
import { Link } from "react-router-dom";
import "./Categories.css";

const CATEGORIES_DATA = [
  {
    name: "Zapatillas",
    path: "/shop?category=Zapatillas",
    img: "https://images.unsplash.com/photo-1607522370275-f14206abe5d3?q=80&w=800&auto=format&fit=crop",
    gridClass: "large-1",
  },
  {
    name: "Poleras & Hoodies",
    path: "/shop?category=Poleras",
    img: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=800&auto=format&fit=crop",
    gridClass: "large-2",
  },
  {
    name: "Pantalones",
    path: "/shop?category=Pantalones",
    img: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=800&auto=format&fit=crop",
    gridClass: "normal-1",
  },
  {
    name: "Camisas",
    path: "/shop?category=Camisas",
    img: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=800&auto=format&fit=crop",
    gridClass: "normal-2",
  },
  {
    name: "Cinturones",
    path: "/shop?category=Cinturones",
    img: "https://images.unsplash.com/photo-1624222247344-550fb8ecf782?q=80&w=800&auto=format&fit=crop",
    gridClass: "normal-3",
  },
];

export const Categories = () => {
  return (
    <section className="categories-section section-padding">
      <div className="container">
        <div className="categories-header fade-in">
          <p>Explora por Departamento</p>
          <h2>Categorías</h2>
        </div>
        <div className="categories-grid">
          {CATEGORIES_DATA.map((cat, idx) => (
            <Link
              key={idx}
              to={cat.path}
              className={`category-card ${cat.gridClass} slide-up`}
              style={{ animationDelay: `${idx * 0.1}s` }}
            >
              <img src={cat.img} alt={cat.name} className="category-img" loading="lazy" />
              <div className="category-overlay" />
              <div className="category-content">
                <h3 className="category-name">{cat.name}</h3>
                <span className="category-explore">Explorar →</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
