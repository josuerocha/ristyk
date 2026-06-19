import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import "./Brands.css";

const DEFAULT_BRANDS = [
  "Rick Owens",
  "Maison Margiela",
  "Maison Mihara",
  "Supreme",
  "Chrome Hearts",
  "Balenciaga",
  "Vetements",
  "Fear Of God",
  "Represent",
  "Stüssy",
  "Yeezy"
];

export const Brands = () => {
  const [brands, setBrands] = useState(DEFAULT_BRANDS);

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const { data, error } = await supabase
          .from("productos")
          .select("marca");

        if (error) {
          console.error("Error fetching brands from Supabase:", error);
          return;
        }

        if (data && data.length > 0) {
          const uniqueBrands = Array.from(new Set(data.map((p) => p.marca).filter(Boolean)));
          if (uniqueBrands.length > 0) {
            setBrands(uniqueBrands);
          }
        }
      } catch (err) {
        console.error("Error in brands fetch:", err);
      }
    };
    fetchBrands();
  }, []);

  // Double/Triple the array to ensure continuous marquee scrolling
  const marqueeItems = brands.length > 0 ? [...brands, ...brands, ...brands] : [];

  return (
    <section className="brands-section">
      <div className="brands-container">
        <div className="brands-header">
          <p>Curated Luxury Labels</p>
        </div>
        {marqueeItems.length > 0 && (
          <div className="brands-marquee">
            <div className="marquee-content">
              {marqueeItems.map((brand, index) => (
                <Link
                  key={index}
                  to={`/shop?brand=${encodeURIComponent(brand)}`}
                  className="brand-item"
                >
                  {brand}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
