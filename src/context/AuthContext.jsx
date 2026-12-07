
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import api from "../api/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  // Restore the customer's session when the app opens or refreshes.
  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const response = await api.get("/auth/me");

        if (active) {
          setCustomer(response.data);
          setIsAuthenticated(true);
        }
      } catch {
        if (active) {
          setCustomer(null);
          setIsAuthenticated(false);
        }
      } finally {
        if (active) {
          setAuthLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  // Authenticate an existing customer.
  async function login(credentials) {
    setAuthLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email: credentials.email.trim().toLowerCase(),
        password: credentials.password,
      });

      setCustomer(response.data);
      setIsAuthenticated(true);

      return response.data;
    } finally {
      setAuthLoading(false);
    }
  }

  // Register a new customer.
  async function signup(customerData) {
    const response = await api.post("/auth/signup", {
      firstName: customerData.firstName.trim(),
      lastName: customerData.lastName.trim(),
      email: customerData.email.trim().toLowerCase(),
      password: customerData.password,
      phone: customerData.phone?.trim() || "",
    });

    // Signup creates an account but does not log the customer in.
    // Your backend currently requires a separate login request.
    return response.data;
  }

  // End the backend session and clear local authentication state.
  async function logout() {
    try {
      await api.post("/auth/logout");
    } finally {
      setCustomer(null);
      setIsAuthenticated(false);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        customer,
        isAuthenticated,
        authLoading,
        login,
        signup,
        logout,
        setCustomer,
        setIsAuthenticated,
        setAuthLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
