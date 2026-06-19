import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Heart, ShoppingBag, ArrowLeft, ChevronDown, ChevronUp } from "lucide-react";
import { ProductCard } from "../components/ProductCard";
import { useCart } from "../context/CartContext";
import { useFavorites } from "../context/FavoritesContext";
import { supabase } from "../lib/supabase";
import "./ProductDetail.css";

export const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [sizeError, setSizeError] = useState(false);
  const [loading, setLoading] = useState(true);

  // Accordions states
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [shippingOpen, setShippingOpen] = useState(false);

  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();

useEffect(() => {
  const fetchProductDetails = async () => {
    setLoading(true);

    try {
      // Fetch product by ID
      const { data, error } = await supabase
        .from("productos")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        console.error("Error loading product details:", error);
      }

      if (data) {
        const mappedProduct = {
          ...data,
          identificacion: data.id
        };

        // Fetch variants and their sizes
        const { data: variantsData, error: variantsErr } = await supabase
          .from("variantes_producto")
          .select(`
            stock_disponible,
            tallas:talla_id (
              id,
              nombre
            )
          `)
          .eq("producto_id", id);

        if (variantsErr) {
          console.error("Error loading variants:", variantsErr);
        }

        if (variantsData) {
          // Extract unique size names that are available in stock
          let availableSizes = variantsData
            .filter((v) => v.stock_disponible > 0 && v.tallas)
            .map((v) => v.tallas.nombre);

          // Defensive filtering based on product type
          const nameLower = (data.nombre || "").toLowerCase();
          const isSneaker = data.categoria_id === "54ca348e-a487-40f7-baf2-382a27d7d563" ||
                            nameLower.includes("sneaker") ||
                            nameLower.includes("zapatilla") ||
                            nameLower.includes("low") ||
                            nameLower.includes("high-top");

          if (isSneaker) {
            availableSizes = availableSizes.filter((size) =>
              ["39", "40", "41", "42", "43", "44"].includes(size)
            );
          } else {
            availableSizes = availableSizes.filter((size) =>
              ["XS", "S", "M", "L", "XL"].includes(size)
            );
          }

          mappedProduct.sizes = availableSizes;
        } else {
          mappedProduct.sizes = [];
        }

        setProduct(mappedProduct);

        // Fetch related products (same category, excluding current product)
        const { data: related } = await supabase
          .from("productos")
          .select("*")
          .eq("categoria_id", data.categoria_id)
          .neq("id", id)
          .limit(4);

        const mappedRelated = (related || []).map((r) => ({
          ...r,
          identificacion: r.id
        }));

        setRelatedProducts(mappedRelated);
      }

    } catch (err) {
      console.error(err);
    }

    setLoading(false);
  };

  fetchProductDetails();
}, [id]);

  if (loading) {
    return (
      <div className="product-detail-page container" style={{ textAlign: "center", padding: "8rem 0" }}>
        <p>Cargando detalles del producto...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="product-detail-page container" style={{ textAlign: "center", padding: "8rem 0" }}>
        <h2>Producto no encontrado</h2>
        <p style={{ margin: "2rem 0" }}>El producto que buscas no existe o fue eliminado.</p>
        <Link to="/shop" className="btn-primary">
          Volver a la Tienda
        </Link>
      </div>
    );
  }

  const handleAddToCart = () => {
    if (!selectedSize) {
      setSizeError(true);
      return;
    }
    setSizeError(false);
    addToCart(product, 1, selectedSize);
    
    alert(`Añadido al carrito: ${product.nombre} (Talla ${selectedSize})`);
  };

  const isFav = isFavorite(product.identificacion);

  return (
    <div className="product-detail-page fade-in">
      <div className="container">
        
        {/* Back Link */}
        <Link
          to="/shop"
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
          <ArrowLeft size={16} /> Volver a la Tienda
        </Link>

        <div className="product-detail-container">
          
          {/* Left Column: Gallery */}
          <div className="product-gallery">
            <div className="product-main-img-container">
              <img
                src={product.imagen_url || "https://placehold.co/600x800?text=RISTYK"}
                alt={product.nombre}
                className="product-main-img"
              />
            </div>
          </div>

          {/* Right Column: Info Panel */}
          <div className="product-info-panel">
            <span className="product-detail-brand">{product.marca}</span>
            <h1 className="product-detail-name">{product.nombre}</h1>
            <div className="product-detail-price">${product.precio} USD</div>

            <p className="product-detail-desc">{product.descripcion}</p>

            {/* Size Selector */}
            {Number(product.stock_total) > 0 && product.sizes && product.sizes.length > 0 && (
              <div className="detail-option-group">
                <div className="detail-option-header">
                  <span>Seleccionar Talla</span>
                  <span className={`stock-indicator ${Number(product.stock_total) <= 3 ? "low" : ""}`}>
                    {Number(product.stock_total) <= 3 ? `¡Sólo quedan ${product.stock_total} unidades!` : "Stock disponible"}
                  </span>
                </div>

                <div className="sizes-select-grid">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      className={`size-select-btn ${selectedSize === size ? "active" : ""}`}
                      onClick={() => {
                        setSelectedSize(size);
                        setSizeError(false);
                      }}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {sizeError && <p className="error-message">Por favor selecciona una talla antes de agregar al carrito.</p>}

            {/* Actions */}
            <div className="detail-actions-row">
              {Number(product.stock_total) > 0 ? (
                <button className="btn-primary detail-add-btn" onClick={handleAddToCart}>
                  <ShoppingBag size={18} style={{ marginRight: "0.5rem" }} /> Agregar al carrito
                </button>
              ) : (
                <button className="btn-primary detail-add-btn disabled" disabled style={{ opacity: 0.5, cursor: "not-allowed" }}>
                  Agotado
                </button>
              )}

              <button
                className={`detail-fav-btn ${isFav ? "active" : ""}`}
                onClick={() => toggleFavorite(product)}
                aria-label={isFav ? "Eliminar de favoritos" : "Agregar a favoritos"}
              >
                <Heart size={20} fill={isFav ? "currentColor" : "none"} />
              </button>
            </div>

            {/* Accordions */}
            <div className="detail-accordion">
              <div className="detail-accordion-header" onClick={() => setDetailsOpen(!detailsOpen)}>
                <span>Detalles de Producto & Materiales</span>
                {detailsOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </div>
              {detailsOpen && (
                <div className="detail-accordion-content">
                  <p style={{ fontSize: "0.85rem", marginBottom: "0.5rem" }}>
                    • Confeccionado con fibras de algodón orgánico hiladas en anillos de calibre pesado.
                  </p>
                  <p style={{ fontSize: "0.85rem", marginBottom: "0.5rem" }}>
                    • Fabricación premium Made in Italy o Los Ángeles, California.
                  </p>
                  <p style={{ fontSize: "0.85rem" }}>
                    • Lavar a mano en frío. Secar sobre una superficie plana para preservar la estructura.
                  </p>
                </div>
              )}
            </div>

            <div className="detail-accordion" style={{ borderBottom: "1px solid var(--border-color)" }}>
              <div className="detail-accordion-header" onClick={() => setShippingOpen(!shippingOpen)}>
                <span>Envío & Devoluciones</span>
                {shippingOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </div>
              {shippingOpen && (
                <div className="detail-accordion-content">
                  <p style={{ fontSize: "0.85rem", marginBottom: "0.5rem" }}>
                    • <strong>Envío estándar:</strong> 3-5 días hábiles. Envío gratuito en compras superiores a $500 USD.
                  </p>
                  <p style={{ fontSize: "0.85rem" }}>
                    • <strong>Devoluciones:</strong> Disponibles en un plazo de 14 días desde la entrega del pedido en su empaque original sin usar.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="related-products-section">
            <h2 className="related-products-title">También te podría gustar</h2>
            <div className="related-products-grid">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
export default ProductDetail;
