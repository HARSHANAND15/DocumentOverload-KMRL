import { createContext, useContext, useState, ReactNode } from "react";
import { User } from "../types";

interface AuthContextType {
  user: User | null;
  loginUser: (user: User) => void;
  logoutUser: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem("kmrl_user");
    if (!stored) return null;

    try {
      const parsed = JSON.parse(stored) as User;
      if (typeof parsed.token !== "string" || !parsed.token) {
        localStorage.removeItem("kmrl_user");
        return null;
      }
      return parsed;
    } catch {
      localStorage.removeItem("kmrl_user");
      return null;
    }
  });

  const loginUser = (newUser: User) => {
    localStorage.setItem("kmrl_user", JSON.stringify(newUser));
    setUser(newUser);
  };

  const logoutUser = () => {
    localStorage.removeItem("kmrl_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loginUser, logoutUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
