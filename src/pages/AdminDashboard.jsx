import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Edit2, Trash2, Eye, X, RefreshCw } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import "./AdminDashboard.css";

const SIZES_OPTIONS = ["S", "M", "L", "XL", "XS", "39", "40", "41", "42", "43", "44", "30", "32", "34", "36"];
const CATEGORIES_OPTIONS = ["Poleras", "Pantalones", "Camisas", "Zapatillas", "Cinturones"];

export const AdminDashboard = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  // Tab State
  const [activeTab, setActiveTab] = useState("products"); // products | orders

  // Catalog State
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [orders, setOrders] = useState([]);

  // Database Metadata States
  const [categories, setCategories] = useState([]);
  const [tallas, setTallas] = useState([]);
  const [variants, setVariants] = useState([]);

  // Form State
  const [editMode, setEditMode] = useState(false);
  const [editingProductId, setEditingProductId] = useState("");
  const [formName, setFormName] = useState("");
  const [formBrand, setFormBrand] = useState("");
  const [formCategory, setFormCategory] = useState("Poleras");
  const [formPrice, setFormPrice] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formImages, setFormImages] = useState("");
  const [formSizes, setFormSizes] = useState([]);
  const [formStock, setFormStock] = useState("");
  const [formIsNew, setFormIsNew] = useState(true);
  const [formIsMostWanted, setFormIsMostWanted] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  // Modal State
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Authenticate Admin access
  useEffect(() => {
    if (!user) {
      navigate("/login?redirect=/admin");
    } else if (!isAdmin) {
      alert("Acceso denegado: Se requieren permisos de administrador.");
      navigate("/profile");
    }
  }, [user, isAdmin, navigate]);

  // Clean form sizes when category changes to prevent cross-contamination
  useEffect(() => {
    const isFootwear = formCategory.toLowerCase() === "zapatillas";
    const allowedSizes = isFootwear
      ? ["39", "40", "41", "42", "43", "44"]
      : ["XS", "S", "M", "L", "XL"];
    setFormSizes((prev) => prev.filter((size) => allowedSizes.includes(size)));
  }, [formCategory]);


  // Load catalog details
  const loadData = async () => {
    try {
      const { data: prodData } = await supabase
        .from('productos')
        .select('*')
        .order('created_at', { ascending: false });

      const { data: catData } = await supabase
        .from('categorias')
        .select('*');

      const { data: tallasData } = await supabase
        .from('tallas')
        .select('*');

      const { data: variantsData } = await supabase
        .from('variantes_producto')
        .select('*');

      const { data: orderData } = await supabase
        .from('pedidos')
        .select(`
          id,
          total,
          estado,
          created_at,
          nombre_cliente,
          telefono,
          direccion,
          user_id,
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
              precio
            )
          )
        `)
        .order('created_at', { ascending: false });

      if (catData) setCategories(catData);
      if (tallasData) setTallas(tallasData);
      if (variantsData) setVariants(variantsData);

      if (prodData) {
        setProducts(prodData.map(p => ({ ...p, identificacion: p.id })));
        const uniqueBrands = [...new Set(prodData.map(p => p.marca))];
        setBrands(uniqueBrands);
      }

      if (orderData) {
        // Map database response to match the UI template layout
        const mappedOrders = orderData.map((order) => ({
          id: order.id,
          date: new Date(order.created_at).toLocaleDateString(),
          status: order.estado,
          total: order.total,
          customer: {
            name: order.nombre_cliente,
            email: order.user_id ? "Registrado" : "Invitado",
            phone: order.telefono,
            address: order.direccion
          },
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
              quantity: detail.quantity,
              size: "U"
            };
          })
        }));
        setOrders(mappedOrders);
      }
    } catch (err) {
      console.error("Error loading admin data:", err);
    }
  };

  useEffect(() => {
    if (user && isAdmin) {
      loadData();
    }
  }, [user, isAdmin]);

  if (!user || !isAdmin) return null;

  // Handle sizes selection checklist
  const handleSizeToggle = (size) => {
    setFormSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  // Clear Form
  const resetForm = () => {
    setEditMode(false);
    setEditingProductId("");
    setFormName("");
    setFormBrand("");
    setFormCategory("Poleras");
    setFormPrice("");
    setFormDescription("");
    setFormImages("");
    setFormSizes([]);
    setFormStock("");
    setFormIsNew(true);
    setFormIsMostWanted(false);
    setFormError("");
    setFormSuccess("");
  };

  // Submit Product Form (Create / Edit)
  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (!formBrand.trim()) {
      setFormError("Por favor ingresa la marca.");
      return;
    }
    if (formSizes.length === 0) {
      setFormError("Por favor selecciona al menos una talla.");
      return;
    }

    const imageArray = formImages
      .split(",")
      .map((img) => img.trim())
      .filter((img) => img !== "");

    const finalImage = imageArray[0] || "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=800";

    // Find category ID matching formCategory name
    let catId = null;
    const foundCat = categories.find(c => c.nombre.toLowerCase() === formCategory.toLowerCase());
    if (foundCat) {
      catId = foundCat.id;
    } else if (categories.length > 0) {
      catId = categories[0].id;
    }

    const productPayload = {
      nombre: formName,
      marca: formBrand,
      precio: parseFloat(formPrice) || 0,
      descripcion: formDescription,
      imagen_url: finalImage,
      stock_total: parseInt(formStock) || 0,
      categoria_id: catId,
      destacado: formIsMostWanted
    };

    try {
      if (editMode) {
        // Update product table
        const { error } = await supabase
          .from('productos')
          .update(productPayload)
          .eq('id', editingProductId);

        if (error) {
          setFormError(error.message);
        } else {
          // Re-create variants for variants table
          await supabase.from('variantes_producto').delete().eq('producto_id', editingProductId);

          const variantRows = formSizes.map(sizeName => {
            const foundT = tallas.find(t => t.nombre.toLowerCase() === sizeName.toLowerCase());
            return foundT ? {
              producto_id: editingProductId,
              talla_id: foundT.id,
              stock_disponible: Math.ceil(productPayload.stock_total / formSizes.length)
            } : null;
          }).filter(Boolean);

          if (variantRows.length > 0) {
            await supabase.from('variantes_producto').insert(variantRows);
          }

          setFormSuccess("Producto actualizado con éxito.");
          resetForm();
          loadData();
        }
      } else {
        // Create new product
        const { data: newProd, error } = await supabase
          .from('productos')
          .insert(productPayload)
          .select()
          .single();

        if (error) {
          setFormError(error.message);
        } else if (newProd) {
          // Create variant rows
          const variantRows = formSizes.map(sizeName => {
            const foundT = tallas.find(t => t.nombre.toLowerCase() === sizeName.toLowerCase());
            return foundT ? {
              producto_id: newProd.id,
              talla_id: foundT.id,
              stock_disponible: Math.ceil(productPayload.stock_total / formSizes.length)
            } : null;
          }).filter(Boolean);

          if (variantRows.length > 0) {
            await supabase.from('variantes_producto').insert(variantRows);
          }

          setFormSuccess("Producto creado con éxito.");
          resetForm();
          loadData();
        }
      }
    } catch (ex) {
      setFormError("Error al guardar el producto.");
    }
  };

  // Delete Product
  const handleDeleteProduct = async (productId) => {
    if (window.confirm("¿Estás seguro de que quieres eliminar este producto?")) {
      try {
        // Delete variants and favorites to satisfy foreign key constraints
        await supabase.from('variantes_producto').delete().eq('producto_id', productId);
        await supabase.from('favoritos').delete().eq('producto_id', productId);
        
        const { error } = await supabase.from('productos').delete().eq('id', productId);
        if (error) {
          alert("Error al eliminar: " + error.message);
        } else {
          loadData();
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Edit Product trigger (loads data to form)
  const triggerEditMode = (product) => {
    setEditMode(true);
    setEditingProductId(product.id);
    setFormName(product.nombre);
    setFormBrand(product.marca);
    
    const foundCat = categories.find(c => c.id === product.categoria_id);
    setFormCategory(foundCat ? foundCat.nombre : "Poleras");
    setFormPrice(product.precio);
    setFormDescription(product.descripcion);
    setFormImages(product.imagen_url || "");
    
    // Read current variant sizes from state
    const currentSizes = variants
      .filter((v) => v.producto_id === product.id)
      .map((v) => {
        const t = tallas.find((sizeT) => sizeT.id === v.talla_id);
        return t ? t.nombre : null;
      })
      .filter(Boolean);

    setFormSizes(currentSizes);
    setFormStock(product.stock_total);
    setFormIsNew(product.destacado);
    setFormIsMostWanted(product.destacado);
    setFormError("");
    setFormSuccess("");
  };

  // Toggle Order Status
  const toggleOrderStatus = async (orderId, currentStatus) => {
    let nextStatus = "Pendiente";
    if (currentStatus === "Pendiente") nextStatus = "Enviado";
    else if (currentStatus === "Enviado") nextStatus = "Completado";
    else nextStatus = "Pendiente";

    try {
      const { error } = await supabase
        .from('pedidos')
        .update({ estado: nextStatus })
        .eq('id', orderId);

      if (error) {
        console.error("Error updating order status:", error);
      } else {
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="admin-page fade-in">
      <div className="container">
        
        {/* Header */}
        <div className="admin-header">
          <h1>Admin Dashboard</h1>
          <button className="btn-secondary" onClick={loadData} style={{ padding: "0.8rem 1.2rem", display: "inline-flex", gap: "0.5rem", fontSize: "0.75rem" }}>
            <RefreshCw size={14} /> Sincronizar
          </button>
        </div>

        {/* Tabs */}
        <div className="admin-tabs">
          <button
            className={`admin-tab-btn ${activeTab === "products" ? "active" : ""}`}
            onClick={() => setActiveTab("products")}
          >
            Gestión de Productos ({products.length})
          </button>
          <button
            className={`admin-tab-btn ${activeTab === "orders" ? "active" : ""}`}
            onClick={() => setActiveTab("orders")}
          >
            Gestión de Pedidos ({orders.length})
          </button>
        </div>

        {/* Products Management Content */}
        {activeTab === "products" && (
          <div className="admin-products-layout">
            
            {/* Products Table List */}
            <div>
              <h3 style={{ marginBottom: "1.5rem", letterSpacing: "0.05em" }}>Productos Disponibles</h3>
              {products.length === 0 ? (
                <p>No hay productos en la base de datos.</p>
              ) : (
                <div className="admin-table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Miniatura</th>
                        <th>Marca</th>
                        <th>Nombre</th>
                        <th>Precio</th>
                        <th>Stock</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((p) => (
                        <tr key={p.id}>
                          <td>
                            <img src={p.imagen_url || "https://placehold.co/100?text=RISTYK"} alt={p.nombre} />
                          </td>
                          <td>
                            <strong>{p.marca}</strong>
                          </td>
                          <td>{p.nombre}</td>
                          <td>${p.precio} USD</td>
                          <td>
                            <span style={{ color: Number(p.stock_total) === 0 ? "var(--danger)" : "inherit", fontWeight: Number(p.stock_total) === 0 ? "bold" : "normal" }}>
                              {p.stock_total}
                            </span>
                          </td>
                          <td>
                            <button
                              className="admin-action-btn"
                              onClick={() => triggerEditMode(p)}
                              aria-label="Editar"
                            >
                              <Edit2 size={12} />
                            </button>
                            <button
                              className="admin-action-btn delete"
                              onClick={() => handleDeleteProduct(p.id)}
                              aria-label="Eliminar"
                            >
                              <Trash2 size={12} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Sidebar CRUD Form */}
            <aside className="admin-panel-box">
              <h3 className="admin-panel-title">
                {editMode ? "Editar Producto" : "Nuevo Producto"}
              </h3>
              
              <form onSubmit={handleSubmitProduct} className="checkout-form">
                {formError && <div className="auth-error">{formError}</div>}
                {formSuccess && <div className="auth-error" style={{ color: "var(--success)", borderColor: "var(--success)", backgroundColor: "rgba(46, 196, 182, 0.05)" }}>{formSuccess}</div>}

                <div className="form-group">
                  <label htmlFor="fname">Nombre del Producto</label>
                  <input
                    type="text"
                    id="fname"
                    className="form-input"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    required
                    placeholder="Ej. Geobasket Sneakers"
                  />
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="fbrand">Marca</label>
                    <input
                      type="text"
                      id="fbrand"
                      className="form-input"
                      value={formBrand}
                      onChange={(e) => setFormBrand(e.target.value)}
                      required
                      placeholder="Ej. Rick Owens"
                      list="brands-datalist"
                    />
                    <datalist id="brands-datalist">
                      {brands.map((b) => (
                        <option key={b} value={b} />
                      ))}
                    </datalist>
                  </div>

                  <div className="form-group">
                    <label htmlFor="fcategory">Categoría</label>
                    <select
                      id="fcategory"
                      className="sort-select"
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      style={{ width: "100%", height: "46px" }}
                    >
                      {CATEGORIES_OPTIONS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="fprice">Precio ($ USD)</label>
                    <input
                      type="number"
                      id="fprice"
                      className="form-input"
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      required
                      placeholder="990"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="fstock">Stock Disponible</label>
                    <input
                      type="number"
                      id="fstock"
                      className="form-input"
                      value={formStock}
                      onChange={(e) => setFormStock(e.target.value)}
                      required
                      placeholder="5"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="fimages">Imágenes (Separadas por comas)</label>
                  <textarea
                    id="fimages"
                    className="form-input"
                    value={formImages}
                    onChange={(e) => setFormImages(e.target.value)}
                    placeholder="http://imagen1.jpg, http://imagen2.jpg"
                    style={{ minHeight: "80px", resize: "vertical" }}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="fdesc">Descripción</label>
                  <textarea
                    id="fdesc"
                    className="form-input"
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    required
                    placeholder="Materiales, detalles de costuras y calce..."
                    style={{ minHeight: "80px", resize: "vertical" }}
                  />
                </div>

                <div className="form-group">
                  <label>Tallas Disponibles</label>
                  <div className="form-checkbox-group">
                    {(formCategory.toLowerCase() === "zapatillas"
                      ? ["39", "40", "41", "42", "43", "44"]
                      : ["XS", "S", "M", "L", "XL"]
                    ).map((size) => (
                      <label key={size} className={`form-checkbox-label ${formSizes.includes(size) ? "active" : ""}`}>
                        <input
                          type="checkbox"
                          checked={formSizes.includes(size)}
                          onChange={() => handleSizeToggle(size)}
                        />
                        {size}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="form-row-2">
                  <label className={`form-checkbox-label ${formIsNew ? "active" : ""}`}>
                    <input
                      type="checkbox"
                      checked={formIsNew}
                      onChange={(e) => setFormIsNew(e.target.checked)}
                    />
                    Colección Nueva
                  </label>

                  <label className={`form-checkbox-label ${formIsMostWanted ? "active" : ""}`}>
                    <input
                      type="checkbox"
                      checked={formIsMostWanted}
                      onChange={(e) => setFormIsMostWanted(e.target.checked)}
                    />
                    Most Wanted
                  </label>
                </div>

                <div className="detail-actions-row" style={{ marginTop: "1rem" }}>
                  <button type="submit" className="btn-primary" style={{ flex: 1 }}>
                    {editMode ? "Guardar" : "Crear"}
                  </button>
                  {editMode && (
                    <button type="button" className="btn-secondary" onClick={resetForm}>
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </aside>
          </div>
        )}

        {/* Orders Management Content */}
        {activeTab === "orders" && (
          <div>
            <h3 style={{ marginBottom: "1.5rem", letterSpacing: "0.05em" }}>Pedidos Realizados</h3>
            {orders.length === 0 ? (
              <p>Aún no hay pedidos registrados.</p>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID Pedido</th>
                      <th>Fecha</th>
                      <th>Cliente</th>
                      <th>Total</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td>
                          <strong>{o.id}</strong>
                        </td>
                        <td>{o.date}</td>
                        <td>
                          {o.customer.name} <span style={{ color: "var(--text-muted)", fontSize: "0.75rem" }}>({o.customer.email})</span>
                        </td>
                        <td>${o.total} USD</td>
                        <td>
                          <button
                            className={`order-status-badge ${o.status.toLowerCase()}`}
                            onClick={() => toggleOrderStatus(o.id, o.status)}
                            title="Haz clic para cambiar estado"
                            style={{ cursor: "pointer" }}
                          >
                            {o.status}
                          </button>
                        </td>
                        <td>
                          <button
                            className="admin-action-btn"
                            onClick={() => setSelectedOrder(o)}
                            aria-label="Ver Detalles"
                            style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}
                          >
                            <Eye size={12} /> Ver Detalles
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Modal for Order Details */}
      {selectedOrder && (
        <div className="admin-order-details-modal">
          <div className="admin-order-modal-card fade-in">
            <button className="admin-order-modal-close" onClick={() => setSelectedOrder(null)}>
              <X size={24} />
            </button>

            <h3 className="admin-panel-title">Detalles del Pedido: {selectedOrder.id}</h3>

            <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginBottom: "2rem", fontSize: "0.9rem" }}>
              <div>
                <strong>Cliente:</strong> {selectedOrder.customer.name}
              </div>
              <div>
                <strong>Email:</strong> {selectedOrder.customer.email}
              </div>
              <div>
                <strong>Teléfono:</strong> {selectedOrder.customer.phone}
              </div>
              <div>
                <strong>Dirección de Envío:</strong> {selectedOrder.customer.address}
              </div>
              <div>
                <strong>Fecha de Compra:</strong> {selectedOrder.date}
              </div>
              <div>
                <strong>Estado del Envío:</strong>{" "}
                <span className={`order-status-badge ${selectedOrder.status.toLowerCase()}`} style={{ display: "inline-block" }}>
                  {selectedOrder.status}
                </span>
              </div>
            </div>

            <h4 style={{ marginBottom: "1rem", fontSize: "0.85rem", letterSpacing: "0.05em" }}>Artículos</h4>
            <div style={{ border: "1px solid var(--border-color)", padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem", backgroundColor: "var(--bg-secondary)", marginBottom: "2rem" }}>
              {selectedOrder.items.map((item, idx) => (
                <div key={idx} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                  <span>
                    {item.product.marca} — {item.product.nombre} (Talla: {item.size}) <strong>x{item.quantity}</strong>
                  </span>
                  <span>${(Number(item.product.precio) || 0) * item.quantity} USD</span>
                </div>
              ))}
              <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: "1rem", display: "flex", justifyContent: "space-between", fontWeight: "600", fontSize: "0.95rem" }}>
                <span>Total Facturado:</span>
                <span>${selectedOrder.total} USD</span>
              </div>
            </div>

            <button className="btn-primary" onClick={() => setSelectedOrder(null)} style={{ width: "100%" }}>
              Cerrar Detalles
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminDashboard;
