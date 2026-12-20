"use client";
import { createContext, useContext, useState, useCallback, ReactNode } from "react";

type DbHealth = {
  status: "ok" | "waking" | "down";
  message: string | null;
};

type DbContextType = {
  db: DbHealth;
  setDbHealth: (health: DbHealth) => void;
};

const DbContext = createContext<DbContextType | null>(null);

export function DbProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DbHealth>({ status: "ok", message: null });

  const setDbHealth = useCallback((health: DbHealth) => {
    setDb(health);
  }, []);

  return (
    <DbContext.Provider value={{ db, setDbHealth }}>
      {children}
    </DbContext.Provider>
  );
}

export function useDb() {
  const ctx = useContext(DbContext);
  if (!ctx) throw new Error("useDb must be used within DbProvider");
  return ctx;
}
