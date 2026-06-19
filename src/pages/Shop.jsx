import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "../components/ProductCard";
import { supabase } from "../lib/supabase";
import "./Shop.css";

const SIZES_OPTIONS = []; // Placeholder fallback, dynamic arrays are defined inside component

export const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Catalog State
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Dynamic Metadata States
  const [categories, setCategories] = useState([]);
  const [tallas, setTallas] = useState([]);
  const [variants, setVariants] = useState([]);

  // Derived arrays to keep compatibility with rendering
  const CATEGORIES_OPTIONS = categories.map((c) => c.nombre);
  const SIZES_OPTIONS = tallas
    .filter((t) => ["XS", "S", "M", "L", "XL", "39", "40", "41", "42", "43", "44"].includes(t.nombre))
    .sort((a, b) => {
      const order = ["XS", "S", "M", "L", "XL", "39", "40", "41", "42", "43", "44"];
      return order.indexOf(a.nombre) - order.indexOf(b.nombre);
    })
    .map((t) => t.nombre);

  // Filters State
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [selectedBrands, setSelectedBrands] = useState(() => {
    const brandParam = searchParams.get("brand");
    return brandParam ? [brandParam] : [];
  });
  const [selectedCategories, setSelectedCategories] = useState(() => {
    const catParam = searchParams.get("category");
    return catParam ? [catParam] : [];
  });
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [maxPrice, setMaxPrice] = useState(1500);
  const [sortBy, setSortBy] = useState("recent");
  
  // Mobile filter visibility
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Read URL search params
  useEffect(() => {
    const searchVal = searchParams.get("search");
    if (searchVal !== null) setSearchQuery(searchVal);

    const brandVal = searchParams.get("brand");
    if (brandVal !== null) {
      setSelectedBrands([brandVal]);
    }

    const catVal = searchParams.get("category");
    if (catVal !== null) {
      setSelectedCategories([catVal]);
    }

    const filterVal = searchParams.get("filter");
    if (filterVal === "new") {
      setSortBy("recent");
    }
  }, [searchParams]);

  // Load products, brands, categories, sizes and variants from Supabase
  useEffect(() => {
    const loadCatalog = async () => {
      setLoading(true);

      try {
        const { data: prodData, error: prodErr } = await supabase
          .from("productos")
          .select("*");

        const { data: catData, error: catErr } = await supabase
          .from("categorias")
          .select("*");

        const { data: tallasData, error: tallasErr } = await supabase
          .from("tallas")
          .select("*");

        const { data: variantsData, error: varErr } = await supabase
          .from("variantes_producto")
          .select("*");

        if (prodErr || catErr || tallasErr || varErr) {
          console.error("Error loading catalog details:", prodErr || catErr || tallasErr || varErr);
        } else {
          setProducts(prodData ? prodData.map((p) => ({ ...p, identificacion: p.id })) : []);
          setCategories(catData || []);
          setTallas(tallasData || []);
          setVariants(variantsData || []);

          const uniqueBrands = [
            ...new Set((prodData || []).map((p) => p.marca))
          ];
          setBrands(uniqueBrands);
        }
      } catch (err) {
        console.error("Error:", err);
      }

      setLoading(false);
    };

    loadCatalog();
  }, []);

  // Filter & Sort Logic
  useEffect(() => {
    let result = [...products];

    // Buscador
    if (searchQuery.trim() !== "") {
      result = result.filter(
        (p) =>
          p.nombre?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.marca?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Marcas
    if (selectedBrands.length > 0) {
      result = result.filter((p) =>
        selectedBrands.includes(p.marca)
      );
    }

    // Categorias
    if (selectedCategories.length > 0) {
      const targetCategoryIds = selectedCategories.map(catName => {
        const found = categories.find(c => c.nombre.toLowerCase() === catName.toLowerCase());
        return found ? found.id : null;
      }).filter(Boolean);

      if (targetCategoryIds.length > 0) {
        result = result.filter((p) => targetCategoryIds.includes(p.categoria_id));
      }
    }

    // Tallas (Sizes)
    if (selectedSizes.length > 0) {
      const targetSizeIds = selectedSizes.map(sizeName => {
        const found = tallas.find(t => t.nombre.toLowerCase() === sizeName.toLowerCase());
        return found ? found.id : null;
      }).filter(Boolean);

      if (targetSizeIds.length > 0) {
        result = result.filter((p) => {
          return variants.some(
            (v) => v.producto_id === p.id && targetSizeIds.includes(v.talla_id) && v.stock_disponible > 0
          );
        });
      }
    }

    // Precio
    result = result.filter(
      (p) => Number(p.precio) <= maxPrice
    );

    // Ordenamiento
    if (sortBy === "price-low") {
      result.sort(
        (a, b) => Number(a.precio) - Number(b.precio)
      );
    } else if (sortBy === "price-high") {
      result.sort(
        (a, b) => Number(b.precio) - Number(a.precio)
      );
    }

    setFilteredProducts(result);
  }, [
    products,
    searchQuery,
    selectedBrands,
    selectedCategories,
    selectedSizes,
    maxPrice,
    sortBy,
    categories,
    tallas,
    variants
  ]);

  // Handler functions for adding/removing filters
  const handleBrandChange = (brandName) => {
    setSelectedBrands((prev) =>
      prev.includes(brandName) ? prev.filter((b) => b !== brandName) : [...prev, brandName]
    );
  };

  const handleCategoryChange = (catName) => {
    setSelectedCategories((prev) =>
      prev.includes(catName) ? prev.filter((c) => c !== catName) : [...prev, catName]
    );
  };

  const handleSizeClick = (size) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const clearAllFilters = () => {
    setSelectedBrands([]);
    setSelectedCategories([]);
    setSelectedSizes([]);
    setMaxPrice(1500);
    setSearchQuery("");
    setSearchParams({}); // Clear URL params
  };

  // Helper to remove individual filter tags
  const removeBrandFilter = (brand) => setSelectedBrands((p) => p.filter((b) => b !== brand));
  const removeCategoryFilter = (cat) => setSelectedCategories((p) => p.filter((c) => c !== cat));
  const removeSizeFilter = (size) => setSelectedSizes((p) => p.filter((s) => s !== size));

  const hasActiveFilters =
    selectedBrands.length > 0 ||
    selectedCategories.length > 0 ||
    selectedSizes.length > 0 ||
    maxPrice < 1500 ||
    searchQuery !== "";

  return (
    <div className="shop-page fade-in">
      <div className="container">
        
        {/* Header */}
        <div className="shop-header">
          <div className="shop-title-row">
            <div className="shop-title">
              <h1>Colección</h1>
              <p className="shop-subtitle">Mostrando {filteredProducts.length} productos premium</p>
            </div>
            
            <div className="shop-toolbar">
              <button className="mobile-filters-toggle" onClick={() => setMobileFiltersOpen(true)}>
                <SlidersHorizontal size={16} /> Filtros
              </button>

              <select
                className="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Ordenar productos"
              >
                <option value="recent">Más recientes</option>
                <option value="price-low">Menor precio</option>
                <option value="price-high">Mayor precio</option>
              </select>
            </div>
          </div>
        </div>

        {/* Catalog Grid + Sidebar filters */}
        <div className="shop-container">
          
          {/* Sidebar (Desktop Filter, Mobile Modal) */}
          <aside className={`filters-sidebar ${mobileFiltersOpen ? "active" : ""}`}>
            {mobileFiltersOpen && (
              <button
                onClick={() => setMobileFiltersOpen(false)}
                style={{
                  position: "absolute",
                  top: "2rem",
                  right: "2rem",
                  color: "var(--text-primary)",
                }}
              >
                <X size={28} />
              </button>
            )}

            {/* Search Input in Sidebar */}
            <div className="filter-group">
              <h3 className="filter-group-title">Búsqueda</h3>
              <input
                type="text"
                placeholder="Escribe para buscar..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: "100%",
                  border: "1px solid var(--border-color)",
                  padding: "0.8rem 1rem",
                  fontSize: "0.85rem",
                  backgroundColor: "var(--background)",
                  color: "var(--text-primary)",
                }}
              />
            </div>

            {/* Categories */}
            <div className="filter-group">
              <h3 className="filter-group-title">Categorías</h3>
              <ul className="filter-list">
                {CATEGORIES_OPTIONS.map((cat) => (
                  <li key={cat}>
                    <label className="filter-label">
                      <input
                        type="checkbox"
                        className="filter-checkbox"
                        checked={selectedCategories.includes(cat)}
                        onChange={() => handleCategoryChange(cat)}
                      />
                      {cat}
                    </label>
                  </li>
                ))}
              </ul>
            </div>

            {/* Brands */}
            <div className="filter-group">
              <h3 className="filter-group-title">Marcas</h3>
              <ul className="filter-list">
                {brands.map((brand) => (
                  <li key={brand}>
                    <label className="filter-label">
                      <input
                        type="checkbox"
                        className="filter-checkbox"
                        checked={selectedBrands.includes(brand)}
                        onChange={() => handleBrandChange(brand)}
                      />
                      {brand}
                    </label>
                  </li>
                ))}
              </ul>
            </div>

            {/* Sizes */}
            <div className="filter-group">
              <h3 className="filter-group-title">Tallas</h3>
              <div className="sizes-grid">
                {SIZES_OPTIONS.map((size) => (
                  <button
                    key={size}
                    className={`size-chip ${selectedSizes.includes(size) ? "active" : ""}`}
                    onClick={() => handleSizeClick(size)}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Price slider */}
            <div className="filter-group">
              <h3 className="filter-group-title">Precio Máximo</h3>
              <div className="price-slider-group">
                <input
                  type="range"
                  min="100"
                  max="1500"
                  step="50"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="price-slider"
                />
                <div className="price-range-inputs">
                  <span>$100 USD</span>
                  <strong>${maxPrice} USD</strong>
                </div>
              </div>
            </div>

            {hasActiveFilters && (
              <button
                className="btn-secondary"
                onClick={clearAllFilters}
                style={{ padding: "0.8rem 1.5rem", fontSize: "0.75rem", width: "100%" }}
              >
                Limpiar Filtros
              </button>
            )}

            {mobileFiltersOpen && (
              <button
                className="btn-primary"
                onClick={() => setMobileFiltersOpen(false)}
                style={{ width: "100%", marginTop: "1rem" }}
              >
                Aplicar Filtros
              </button>
            )}
          </aside>

          {/* Catalog view grid */}
          <main className="shop-catalog">
            
            {/* Active filters badges row */}
            {hasActiveFilters && (
              <div className="active-filters">
                {searchQuery !== "" && (
                  <span className="filter-badge">
                    "{searchQuery}"
                    <span className="filter-badge-remove" onClick={() => setSearchQuery("")}>
                      <X size={12} />
                    </span>
                  </span>
                )}
                {selectedCategories.map((c) => (
                  <span key={c} className="filter-badge">
                    {c}
                    <span className="filter-badge-remove" onClick={() => removeCategoryFilter(c)}>
                      <X size={12} />
                    </span>
                  </span>
                ))}
                {selectedBrands.map((b) => (
                  <span key={b} className="filter-badge">
                    {b}
                    <span className="filter-badge-remove" onClick={() => removeBrandFilter(b)}>
                      <X size={12} />
                    </span>
                  </span>
                ))}
                {selectedSizes.map((s) => (
                  <span key={s} className="filter-badge">
                    Talla {s}
                    <span className="filter-badge-remove" onClick={() => removeSizeFilter(s)}>
                      <X size={12} />
                    </span>
                  </span>
                ))}
                {maxPrice < 1500 && (
                  <span className="filter-badge">
                    Max ${maxPrice}
                    <span className="filter-badge-remove" onClick={() => setMaxPrice(1500)}>
                      <X size={12} />
                    </span>
                  </span>
                )}
                <button
                  onClick={clearAllFilters}
                  style={{
                    fontSize: "0.75rem",
                    textDecoration: "underline",
                    color: "var(--text-muted)",
                  }}
                >
                  Borrar todos
                </button>
              </div>
            )}

            {/* Catalog Items */}
            {loading ? (
              <p style={{ padding: "4rem 0", textAlign: "center" }}>Cargando catálogo...</p>
            ) : filteredProducts.length === 0 ? (
              <div className="empty-catalog">
                <h3>No se encontraron productos</h3>
                <p>Intenta quitando algunos filtros o cambiando la búsqueda.</p>
                <button className="btn-primary" onClick={clearAllFilters}>
                  Mostrar Todos los Productos
                </button>
              </div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
                  gap: "2.5rem 1.5rem",
                }}
              >
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
export default Shop;
