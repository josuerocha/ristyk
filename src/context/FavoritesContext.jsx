import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "./AuthContext";

const FavoritesContext = createContext();

export const FavoritesProvider = ({ children }) => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  // Load favorites from Supabase table when user changes
  useEffect(() => {
    const fetchFavorites = async () => {
      if (!user) {
        setFavorites([]);
        return;
      }

      setLoading(true);
      try {
        // Query favoritos and join productos using correct column names
        const { data, error } = await supabase
          .from("favoritos")
          .select(`
            id,
            producto_id,
            productos:producto_id (
              id,
              nombre,
              marca,
              precio,
              descripcion,
              imagen_url,
              categoria_id,
              destacado,
              created_at
            )
          `)
          .eq("user_id", user.id);

        if (error) {
          console.error("Error loading favorites from Supabase:", error);
        } else if (data) {
          // Extract and map the products from the join
          const productsList = data
            .map((item) => {
              const prod = item.productos;
              if (!prod) return null;
              return {
                ...prod,
                identificacion: prod.id // Map id to identificacion for PK compliance
              };
            })
            .filter((p) => p !== null);
          setFavorites(productsList);
        }
      } catch (err) {
        console.error("Error in favorites effect:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, [user]);

  const toggleFavorite = async (product) => {
    if (!user) {
      alert("Inicia sesión con tu cuenta RISTYK para guardar favoritos.");
      return;
    }

    const productId = product.identificacion || product.id;
    const isFav = favorites.some((fav) => (fav.identificacion || fav.id) === productId);

    try {
      if (isFav) {
        // Delete from Supabase
        const { error } = await supabase
          .from("favoritos")
          .delete()
          .eq("user_id", user.id)
          .eq("producto_id", productId);

        if (error) {
          console.error("Error deleting favorite:", error);
        } else {
          setFavorites((prev) => prev.filter((fav) => (fav.identificacion || fav.id) !== productId));
        }
      } else {
        // Insert into Supabase
        const { error } = await supabase
          .from("favoritos")
          .insert({
            user_id: user.id,
            producto_id: productId,
          });

        if (error) {
          console.error("Error inserting favorite:", error);
        } else {
          // Map product to include identificacion before adding to state
          const mappedProduct = {
            ...product,
            identificacion: productId
          };
          setFavorites((prev) => [...prev, mappedProduct]);
        }
      }
    } catch (err) {
      console.error("Error toggling favorite:", err);
    }
  };

  const isFavorite = (productId) => {
    return favorites.some((fav) => (fav.identificacion || fav.id) === productId);
  };

  const value = {
    favorites,
    toggleFavorite,
    isFavorite,
    loading,
  };

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error("useFavorites must be used within a FavoritesProvider");
  }
  return context;
};

