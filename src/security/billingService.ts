import * as RNIap from 'react-native-iap';
import { secureStorage, VerifiedEntitlementRecord } from './secureStorage';

/**
 * SKU oficial de pago único (producto no consumible) en Google Play Console.
 * Configura exactamente este ID en Google Play Console > Productos integrados.
 */
export const PRO_LIFETIME_SKU = 'kitsos_pro_lifetime';

export interface BillingSyncResult {
  isPro: boolean;
  priceLabel: string | null;
  source: 'play_store' | 'secure_cache' | 'none';
}

export async function initializeBilling(): Promise<boolean> {
  try {
    const connected = await RNIap.initConnection();
    return Boolean(connected);
  } catch {
    // En modo 100% offline o sin Google Play Services, la app continúa usando caché segura.
    return false;
  }
}

export async function endBillingConnection(): Promise<void> {
  try {
    await RNIap.endConnection();
  } catch {
    // Ignore cleanup errors
  }
}

export async function fetchProPriceLabel(): Promise<string | null> {
  try {
    const products = await RNIap.fetchProducts({
      skus: [PRO_LIFETIME_SKU],
      type: 'in-app',
    });
    if (!products) {
      return null;
    }
    const match = products.find(p => p.id === PRO_LIFETIME_SKU);
    return match?.displayPrice ?? null;
  } catch {
    return null;
  }
}

export async function persistVerifiedPurchase(
  purchase: RNIap.Purchase,
): Promise<VerifiedEntitlementRecord | null> {
  const token = purchase.purchaseToken ?? purchase.transactionId;
  if (!token || purchase.productId !== PRO_LIFETIME_SKU) {
    return null;
  }

  await RNIap.finishTransaction({ purchase, isConsumable: false });

  const record: VerifiedEntitlementRecord = {
    productId: purchase.productId,
    purchaseToken: token,
    transactionDate: purchase.transactionDate ?? Date.now(),
    verifiedAt: Date.now(),
  };

  await secureStorage.saveVerifiedEntitlement(record);
  return record;
}

export async function restoreProPurchase(): Promise<BillingSyncResult> {
  try {
    const purchases = await RNIap.getAvailablePurchases();
    const proPurchase = purchases.find(p => p.productId === PRO_LIFETIME_SKU);

    if (proPurchase) {
      await persistVerifiedPurchase(proPurchase);
      return { isPro: true, priceLabel: null, source: 'play_store' };
    }
  } catch {
    // Sin conexión a Play Services: validar contra caché cifrada en Keystore.
  }

  const cached = await secureStorage.getVerifiedEntitlement();
  if (cached && cached.productId === PRO_LIFETIME_SKU && cached.purchaseToken) {
    return { isPro: true, priceLabel: null, source: 'secure_cache' };
  }

  return { isPro: false, priceLabel: null, source: 'none' };
}

export async function requestProPurchase(): Promise<void> {
  await RNIap.requestPurchase({
    request: {
      google: { skus: [PRO_LIFETIME_SKU] },
      apple: { sku: PRO_LIFETIME_SKU },
    },
    type: 'in-app',
  });
}
