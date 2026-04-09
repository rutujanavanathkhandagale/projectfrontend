import React, { createContext, useState, useContext } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const login = (token) => {
    // Decode token here
    const decoded = jwtDecode(token);

    const role = decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];
    const userId = decoded["RegistrationId"];
    const customerId = decoded.CustomerId;
    const name = decoded.Name;

    const userData = {
      name,
      role,
      userId,
      customerId
    };

    setUser(userData);

    // Optional: still persist in localStorage if you want reload resilience
    localStorage.setItem("token", token);
    localStorage.setItem("role", role);
    localStorage.setItem("userId", userId);
    if (customerId) localStorage.setItem("customerId", customerId);
    if (name) localStorage.setItem("name", name);
  };

  const logout = () => {
    setUser(null);
    localStorage.clear();
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
