import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { data, error: error?.message || null };
  };

  const register = async (email, password, name) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          role: "user",
        },
      },
    });
    return { data, error: error?.message || null };
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    setUser(null);
    return { error: error?.message || null };
  };

  const updateProfile = async (name, password) => {
    const updates = {
      data: { name }
    };
    if (password) {
      updates.password = password;
    }
    const { data, error } = await supabase.auth.updateUser(updates);
    if (!error && data?.user) {
      setUser(data.user);
    }
    return { data: data?.user || null, error: error?.message || null };
  };

  // Admin check: checks if user has metadata claim or has the preloaded test admin email
  const isAdmin = user?.email === "admin@ristyk.com" || user?.user_metadata?.role === "admin";

  const displayName = user?.user_metadata?.name || user?.email?.split("@")[0] || "Mi Cuenta";

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateProfile,
    isAdmin,
    displayName,
  };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
