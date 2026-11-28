import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

function leerSesion() {
  try {
    const token = localStorage.getItem("token");
    const usuario = JSON.parse(localStorage.getItem("usuario"));
    if (token && usuario) return { token, usuario };
  } catch {
    // localStorage vacío o JSON roto: arranca sin sesión
  }
  return { token: null, usuario: null };
}

export function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(leerSesion);

  const login = (token, usuario) => {
    localStorage.setItem("token", token);
    localStorage.setItem("usuario", JSON.stringify(usuario));
    setSesion({ token, usuario });
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setSesion({ token: null, usuario: null });
  };

  return (
    <AuthContext.Provider value={{ ...sesion, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
