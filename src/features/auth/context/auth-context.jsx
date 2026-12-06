"use client";

import { getCurrentUser, loginUser, logoutUser } from "@/lib/auth";
import {
  createContext,
  useCallback,
  useContext,
  useState,
  useEffect,
} from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");

  // Ask the Express backend whether the HTTP-only cookie is valid.
  const refreshSession = useCallback(async () => {
    try {
      const response = await getCurrentUser();

      setUser(response.data.user);
      setStatus("authenticated");

      return response.data.user;
    } catch (error) {
      // A 401 means there is no valid authenticated session.
      if (error.status === 401) {
        setUser(null);
        setStatus("unauthenticated");
        return null;
      }

      // Network/server errors are different from an invalid session.
      setStatus("error");
      throw error;
    }
  }, []);

  // Login first, then load the authenticated user from the backend.
  const signIn = useCallback(
    async (credentials) => {
      await loginUser(credentials);
      return refreshSession();
    },
    [refreshSession],
  );

  // Clear the backend cookie before clearing the local user state.
  const signOut = useCallback(async () => {
    await logoutUser();
    setUser(null);
    setStatus("unauthenticated");
  }, []);

  // Check the existing session when the application first loads.
  // Check the existing session when the application first loads.
  useEffect(() => {
    let active = true;

    Promise.resolve()
      .then(() => {
        if (active) {
          return refreshSession();
        }

        return null;
      })
      .catch(() => {
        // Keep status as "error"; don't mistake a network failure for logout.
      });

    return () => {
      active = false;
    };
  }, [refreshSession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        status,
        signIn,
        signOut,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook: components use this instead of accessing context directly.
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider.");
  }

  return context;
}
