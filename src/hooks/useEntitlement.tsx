import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as RNIap from 'react-native-iap';
import {
  endBillingConnection,
  fetchProPriceLabel,
  initializeBilling,
  persistVerifiedPurchase,
  requestProPurchase,
  restoreProPurchase,
} from '../security/billingService';
import { secureStorage } from '../security/secureStorage';

interface EntitlementContextValue {
  isPro: boolean;
  isLoading: boolean;
  priceLabel: string | null;
  purchasePro: () => Promise<void>;
  restorePurchases: () => Promise<boolean>;
}

const EntitlementContext = createContext<EntitlementContextValue | undefined>(undefined);

export const EntitlementProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isPro, setIsPro] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [priceLabel, setPriceLabel] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    let purchaseSub: { remove: () => void } | null = null;
    let errorSub: { remove: () => void } | null = null;

    const bootstrap = async () => {
      // 1. Leer primero estado cifrado en Keystore para arranque 100% offline instantáneo
      const cached = await secureStorage.getVerifiedEntitlement();
      if (mounted && cached) {
        setIsPro(true);
      }

      // 2. Intentar conectar con Google Play Billing si está disponible
      const connected = await initializeBilling();
      if (connected && mounted) {
        const [price, restored] = await Promise.all([
          fetchProPriceLabel(),
          restoreProPurchase(),
        ]);
        if (mounted) {
          setPriceLabel(price);
          if (restored.isPro) {
            setIsPro(true);
          }
        }

        purchaseSub = RNIap.purchaseUpdatedListener(async purchase => {
          const verified = await persistVerifiedPurchase(purchase);
          if (verified && mounted) {
            setIsPro(true);
          }
        });

        errorSub = RNIap.purchaseErrorListener(() => {
          // Errores cancelados o sin conexión se manejan silenciosamente sin bloquear la app offline.
        });
      }

      if (mounted) {
        setIsLoading(false);
      }
    };

    bootstrap();

    return () => {
      mounted = false;
      purchaseSub?.remove();
      errorSub?.remove();
      endBillingConnection();
    };
  }, []);

  const purchasePro = useCallback(async () => {
    await requestProPurchase();
  }, []);

  const restorePurchases = useCallback(async () => {
    const result = await restoreProPurchase();
    setIsPro(result.isPro);
    return result.isPro;
  }, []);

  return (
    <EntitlementContext.Provider
      value={{
        isPro,
        isLoading,
        priceLabel,
        purchasePro,
        restorePurchases,
      }}
    >
      {children}
    </EntitlementContext.Provider>
  );
};

export function useEntitlement(): EntitlementContextValue {
  const ctx = useContext(EntitlementContext);
  if (!ctx) {
    throw new Error('useEntitlement must be used inside EntitlementProvider');
  }
  return ctx;
}
