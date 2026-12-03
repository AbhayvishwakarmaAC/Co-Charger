import React, { createContext, useContext } from "react";
import useCharger from "../hooks/useCharger.js";

const ChargerContext = createContext(null);

export function ChargerProvider({ children }) {
  const charger = useCharger();

  return (
    <ChargerContext.Provider value={charger}>
      {children}
    </ChargerContext.Provider>
  );
}

export function useChargerContext() {
  return useContext(ChargerContext);
}