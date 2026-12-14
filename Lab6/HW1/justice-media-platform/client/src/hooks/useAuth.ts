import { useEffect, useState } from "react";
import { FirebaseError } from "firebase/app";
import type { User } from "firebase/auth";

import {
  loginWithGoogle,
  logout,
  subscribeToAuthChanges,
} from "../services/auth";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);

  const [loading, setLoading] = useState(true);

  const [pending, setPending] = useState(false);

  const [error, setError] = useState<string | null>(
    null
  );

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges(
      (currentUser) => {
        setUser(currentUser);
        setLoading(false);
      }
    );

    return () => {
      unsubscribe();
    };
  }, []);

  async function login(): Promise<void> {
    setError(null);
    setPending(true);

    try {
      await loginWithGoogle();
    } catch (error: unknown) {
      if (error instanceof FirebaseError) {
        switch (error.code) {
          case "auth/popup-closed-by-user":
            setError("Sign-in was cancelled.");
            break;

          case "auth/popup-blocked":
            setError(
              "Please allow popups in your browser."
            );
            break;

          case "auth/unauthorized-domain":
            setError(
              "This domain is not authorized."
            );
            break;

          case "auth/network-request-failed":
            setError(
              "Please check your internet connection."
            );
            break;

          default:
            setError("Google sign-in failed.");
        }
      } else {
        setError("Unable to sign in.");
      }
    } finally {
      setPending(false);
    }
  }

  async function handleLogout(): Promise<void> {
    setError(null);
    setPending(true);

    try {
      await logout();
    } catch {
      setError("Unable to sign out.");
    } finally {
      setPending(false);
    }
  }

  return {
    user,
    loading,
    pending,
    error,
    login,
    logout: handleLogout,
  };
}
