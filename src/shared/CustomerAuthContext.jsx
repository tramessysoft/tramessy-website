import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  fetchCurrentCustomer,
  getCustomerToken,
  getStoredCustomer,
  logoutCustomer,
  onCustomerAuthChange,
} from "./customerAuth";

const CustomerAuthContext = createContext(null);

/**
 * Knows who the signed-in website customer is. Wraps the whole site so the navbar
 * and the dashboard share one session.
 */
export function CustomerAuthProvider({ children }) {
  const [customer, setCustomer] = useState(() => (getCustomerToken() ? getStoredCustomer() : null));
  const [checking, setChecking] = useState(() => Boolean(getCustomerToken()));

  useEffect(() => {
    let active = true;

    if (getCustomerToken()) {
      // Confirm the saved session is still valid; an expired one signs the customer out.
      fetchCurrentCustomer()
        .then((current) => active && setCustomer(current))
        .catch(() => {})
        .finally(() => active && setChecking(false));
    }

    const unsubscribe = onCustomerAuthChange(() => {
      setCustomer(getCustomerToken() ? getStoredCustomer() : null);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const logout = useCallback(() => logoutCustomer(), []);

  return (
    <CustomerAuthContext.Provider value={{ customer, checking, logout }}>
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth() {
  const context = useContext(CustomerAuthContext);
  if (!context) throw new Error("useCustomerAuth must be used inside CustomerAuthProvider");
  return context;
}

/** Picks the English or Bangla text for the current website language. */
export function useTr() {
  const { i18n } = useTranslation();
  const isBangla = i18n.language.startsWith("bn");
  return useCallback((en, bn) => (isBangla ? bn : en), [isBangla]);
}
