import React, { createContext, useEffect, useState } from "react";
import jwtDecode from "jwt-decode";
import api, { setAuthToken } from "../api/axiosConfig";

export const AuthContext = createContext();
export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")) || null);

  useEffect(() => {
    if (token) {
      try {
        setAuthToken(token);
        const storedUser = JSON.parse(localStorage.getItem("user"));
        if (storedUser) setUser(storedUser);
        else setUser(jwtDecode(token));
      } catch (e) { logOut(); }
    } else {
      setUser(null);
      setAuthToken(null);
    }
  }, [token]);

  const loginAction = (data) => {
    setToken(data.token);
    setUser(data.user);
    setAuthToken(data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
  };

  const logOut = () => {
    setToken(null); setUser(null); setAuthToken(null); localStorage.removeItem("user");
  };

  return <AuthContext.Provider value={{ token, user, loginAction, logOut }}>{children}</AuthContext.Provider>;
};
