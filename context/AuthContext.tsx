"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { setCookie, getCookie, deleteCookie } from "cookies-next";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "react-toastify";
import {
  COOKIE_USER_KEY,
  COOKIE_TOKEN_KEY,
  COOKIE_REFRESH_KEY,
  getCookieOptions,
} from "@/lib/authCookies";

export { COOKIE_TOKEN_KEY, COOKIE_REFRESH_KEY, getCookieOptions };

// --- Types ---
export type UserRole = "buyer" | "seller" | "admin";

export interface User {
  id: string;
  role: UserRole;
  email: string;
  business_name?: string;
  isOnboarded: boolean;
  isVerified: boolean;
  fullName?: string;
  phoneNumber: number;
  location: string;
  address: string;
  shippingCountry?: string | null;
  shippingState?: string | null;
  shippingLga?: string | null;
  shippingZipCode?: string | null;
  hasSellerProfile: boolean;
  sellerProfile?: {
    businessName: string;
    businessEmail: string;
    businessPhoneNumber: string;
    businessAddress: string;
    businessCity: string;
    businessState: string;
    businessPostalCode: string;
    bio?: string;
    banner?: string;
    logo?: string;
  };
  userAvatar?: string;
  isTwoFactorEnabled: boolean;
  lifetimeSalesVolume: number;
  hasCreatedStore: boolean;
  hasCreatedCreatorProfile: boolean;
}

interface OnboardingData {
  address: string;
  location: string;
  phoneNumber: string;
  role: UserRole;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  verify2FA: (userId: string, code: string, rememberMe: boolean) => Promise<void>;
  register: (payload: {
    fullName: string;
    email: string;
    password: string;
    phoneNumber: string;
    address: string;
    location: string;
    isRegisteringToSell: boolean;
  }) => Promise<any>;
  signIn: (email: string, password: string, rememberMe: boolean) => Promise<any>;
  logout: (returnToCurrent?: boolean) => void;
  completeOnboarding: (data: OnboardingData) => Promise<boolean>;
  refreshUserData: () => Promise<void>;
  refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const PROTECTED_PREFIXES = ["/dashboard", "/account", "/orders", "/disputes", "/onboarding"];

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const router = useRouter();
  const pathname = usePathname();

  const updateLocalUser = useCallback((userData: User) => {
    setUser(userData);
    setCookie(COOKIE_USER_KEY, JSON.stringify(userData), getCookieOptions(7));
  }, []);

  const logout = useCallback(async (returnToCurrent = false) => {
    deleteCookie(COOKIE_USER_KEY);
    deleteCookie(COOKIE_TOKEN_KEY);
    deleteCookie(COOKIE_REFRESH_KEY);
    setUser(null);
    setToken(null);

    if (typeof window !== "undefined") {
      window.localStorage.setItem("logout_event", Date.now().toString());
    }

    try {
      await fetch(`/api/auth/logout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
    } catch {
      // Ignore network errors during logout cleanup
    }

    if (returnToCurrent && pathname && pathname !== "/login") {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
    } else {
      router.push("/login");
    }
  }, [pathname, router]);

  const refreshUserData = useCallback(async () => {
    try {
      let response = await fetch("/api/users/me");

      if (response.status === 401) {
        const refreshRes = await fetch("/api/auth/refresh", { method: "POST" });
        if (refreshRes.ok) {
          response = await fetch("/api/users/me");
        }
      }

      if (response.ok) {
        const result = await response.json();
        if (result.success && result.data) {
          updateLocalUser(result.data);
          return;
        }
      }

      if (response.status === 401) {
        deleteCookie(COOKIE_USER_KEY);
        setUser(null);
        setToken(null);
        const isProtected = PROTECTED_PREFIXES.some((prefix) => pathname?.startsWith(prefix));
        if (isProtected) {
          logout(true);
        }
      }
    } catch (error) {
      console.error("Failed to refresh user data:", error);
    }
  }, [logout, pathname, updateLocalUser]);

  const refreshToken = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/refresh", { method: "POST" });
      const result = await response.json();

      if (response.ok && result.success) {
        await refreshUserData();
      } else {
        console.error("Token refresh failed");
      }
    } catch (error) {
      console.error("Failed to refresh token:", error);
    }
  }, [refreshUserData]);

  // --- HYBRID STEP 1: INSTANT RESTORATION ---
  const loadUserFromCookies = useCallback(() => {
    setIsLoading(true);
    const storedUser = getCookie(COOKIE_USER_KEY);

    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser as string);
        setUser(parsedUser);
        refreshUserData();
      } catch {
        deleteCookie(COOKIE_USER_KEY);
        setUser(null);
      }
    }
    setIsLoading(false);
  }, [refreshUserData]);

  useEffect(() => {
    loadUserFromCookies();

    const syncAuth = (e: StorageEvent) => {
      if (e.key === "logout_event") {
        logout();
      } else if (e.key === "auth_change") {
        loadUserFromCookies();
      }
    };
    window.addEventListener("storage", syncAuth);
    return () => window.removeEventListener("storage", syncAuth);
  }, [loadUserFromCookies, logout]);

  const handleLoginSuccess = (data: any, rememberMe: boolean) => {
    const { user: userData } = data;
    const options = getCookieOptions(rememberMe ? 30 : 1);

    setCookie(COOKIE_USER_KEY, JSON.stringify(userData), options);
    setUser(userData);

    window.localStorage.setItem("auth_change", Date.now().toString());

    if (!userData.isOnboarded) {
      router.push(`/`);
    } else {
      const defaultDashboard =
        userData.role?.toLowerCase() === "buyer"
          ? "/account"
          : `/dashboard/${userData.role?.toLowerCase()}`;
      const redirectUrl =
        (typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("redirect")
          : null) || defaultDashboard;
      router.push(decodeURIComponent(redirectUrl));
    }
  };

  const signIn = async (email: string, password: string, rememberMe: boolean): Promise<any> => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, rememberMe }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Login failed");

      if (data.mfaRequired) {
        return data;
      }

      const { user: userData } = data;

      if (!userData.isEmailVerified) {
        toast.warning("Please verify your email address.");

        await fetch("/api/auth/resend-verification-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });

        return;
      }

      handleLoginSuccess(data, rememberMe);
      return data;
    } catch (err: any) {
      toast.error(err.message || "An error occurred");
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const verify2FA = async (userId: string, code: string, rememberMe: boolean) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/2FA/authenticate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, code, rememberMe }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Invalid Code");

      handleLoginSuccess(data, rememberMe);
    } catch (err: any) {
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async ({
    isRegisteringToSell,
    ...payload
  }: {
    fullName: string;
    email: string;
    password: string;
    phoneNumber: string;
    address: string;
    location: string;
    isRegisteringToSell: boolean;
  }) => {
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: data.message || "Registration failed",
        };
      }

      const { user: newUser } = data;

      if (newUser) {
        setCookie(COOKIE_USER_KEY, JSON.stringify(newUser), getCookieOptions(1));
        setUser(newUser);
      }

      if (newUser && !newUser.isVerified) {
        toast.info("Check your email to verify your account");
      }

      const redirectUrl =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("redirect")
          : null;

      if (isRegisteringToSell) {
        router.push("/onboarding/become-a-seller");
      } else if (redirectUrl) {
        router.push(redirectUrl);
      } else if (newUser?.role === "buyer") {
        router.push("/");
      } else if (newUser?.role) {
        router.push(`/dashboard/${newUser.role.toLowerCase()}`);
      } else {
        router.push("/");
      }

      return {
        success: true,
        data,
      };
    } catch (err: any) {
      return {
        success: false,
        message: err?.message || "Something went wrong",
      };
    } finally {
      setIsLoading(false);
    }
  };

  const completeOnboarding = async (
    formData: OnboardingData
  ): Promise<boolean> => {
    if (!user?.id) {
      router.replace("/login");
      return false;
    }

    const userId = user.id;

    try {
      const response = await fetch(`/api/auth/onboard?id=${userId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 409 || data.code === "ONBOARDING_COMPLETED") {
          const updatedUser = {
            ...user,
            isOnboarded: true,
          };
          setCookie(COOKIE_USER_KEY, JSON.stringify(updatedUser), getCookieOptions(7));
          setUser(updatedUser);
          return true;
        }

        throw {
          status: response.status,
          code: data.code,
          message: data.message,
        };
      }

      const updatedUser = {
        ...user,
        ...data.user,
        isOnboarded: true,
      };

      setCookie(COOKIE_USER_KEY, JSON.stringify(updatedUser), getCookieOptions(7));
      setUser(updatedUser);

      toast.success("Profile completed successfully!");
      return true;
    } catch (err: any) {
      toast.error(err.message || "Onboarding failed");
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isLoading,
        register,
        signIn,
        verify2FA,
        logout: (val) => logout(val),
        completeOnboarding,
        refreshUserData,
        refreshToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
