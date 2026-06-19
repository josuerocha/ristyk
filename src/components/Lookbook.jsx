import React from "react";
import "./Lookbook.css";

const LOOKBOOK_IMAGES = [
  {
    src: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=800&auto=format&fit=crop",
    caption: "Maison Margiela / SS26 Editorial",
    class: "item-1",
  },
  {
    src: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=800&auto=format&fit=crop",
    caption: "Rick Owens / Bela Vol. IV",
    class: "item-2",
  },
  {
    src: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=800&auto=format&fit=crop",
    caption: "Balenciaga / Lost Cargo Campaign",
    class: "item-3",
  },
  {
    src: "https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=800&auto=format&fit=crop",
    caption: "Vetements / Anarchy Reconstructed",
    class: "item-4",
  },
];

export const Lookbook = () => {
  return (
    <section className="lookbook-section section-padding">
      <div className="container">
        <div className="lookbook-header fade-in">
          <p>Visual Narrative</p>
          <h2>Editorial Lookbook</h2>
        </div>

        <div className="lookbook-grid">
          {LOOKBOOK_IMAGES.slice(0, 2).map((item, index) => (
            <div key={index} className={`lookbook-item ${item.class} slide-up`}>
              <img src={item.src} alt={item.caption} loading="lazy" />
              <div className="lookbook-caption">
                <span>{item.caption}</span>
                <span>[ {index + 1} / 4 ]</span>
              </div>
            </div>
          ))}

          <div className="lookbook-text-panel slide-up">
            <h3 className="lookbook-quote">
              "El streetwear no es solo moda. Es una postura contra lo predecible, una deconstrucción del lujo tradicional."
            </h3>
            <span className="lookbook-author">— RISTYK Creative Syndicate</span>
          </div>

          {LOOKBOOK_IMAGES.slice(2, 4).map((item, index) => (
            <div key={index + 2} className={`lookbook-item ${item.class} slide-up`}>
              <img src={item.src} alt={item.caption} loading="lazy" />
              <div className="lookbook-caption">
                <span>{item.caption}</span>
                <span>[ {index + 3} / 4 ]</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
