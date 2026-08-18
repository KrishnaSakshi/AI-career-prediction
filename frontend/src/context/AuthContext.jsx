import React, { createContext, useContext, useState, useEffect } from "react";
import { post } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Restore user from localStorage on mount
    const userId = localStorage.getItem("user_id");
    const userName = localStorage.getItem("user_name");
    const userEmail = localStorage.getItem("user_email");
    if (userId) {
      setUser({ id: userId, name: userName || "", email: userEmail || "" });
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const data = await post("/auth/login", { email, password });

    const userData = {
      id: data.user_id,
      name: data.name,
      email: data.email,
    };
    
    localStorage.setItem("user_id", data.user_id);
    localStorage.setItem("user_name", data.name);
    localStorage.setItem("user_email", data.email);
    
    console.log("User logged in with ID:", data.user_id);
    
    setUser(userData);
    return userData;
  };

  // ✅ MODIFIED: signup no longer stores data or sets user – just returns success
  const signup = async (name, email, password) => {
    const data = await post("/auth/signup", { name, email, password });
    // Do NOT store in localStorage or setUser
    // Only return a success indicator
    console.log("User signed up with ID:", data.user_id);
    return { success: true, userId: data.user_id, message: "Signup successful! Please login." };
  };

  const logout = () => {
    localStorage.removeItem("user_id");
    localStorage.removeItem("user_name");
    localStorage.removeItem("user_email");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}