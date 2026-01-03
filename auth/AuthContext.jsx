import * as SecureStore from "expo-secure-store";
import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(null);

  // carica token all'avvio
  useEffect(() => {
    const load = async () => {
      const token = await SecureStore.getItemAsync("token");
      setIsAuthenticated(!!token);
    };
    load();
  }, []);

  // LOGIN
  const login = async (username, password) => {
    const res = await api.post("/auth/login", {
      username,
      password,
    });

    const login = async (username, password) => {
  const res = await api.post("/auth/login", {
    username,
    password,
  });

  console.log("LOGIN RESPONSE:", res.data);

};

    if (res.data.token) {
      await SecureStore.setItemAsync("token", res.data.token);
      setIsAuthenticated(true);
      return { status: "OK" };
    }

    // OTP richiesto
    if (res.data.temp_token) {
      return {
        status: "OTP_REQUIRED",
        temp_token: res.data.temp_token,
      };
    }

    throw new Error("INVALID_CREDENTIALS");
  };

  // LOGOUT
  const logout = async () => {
    await SecureStore.deleteItemAsync("token");
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
