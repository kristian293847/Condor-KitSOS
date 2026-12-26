import * as Keychain from 'react-native-keychain';
import { createMMKV, MMKV } from 'react-native-mmkv';

const MMKV_KEY_SERVICE = 'com.condorkitsos.mmkv.key';
const ENTITLEMENT_SERVICE = 'com.condorkitsos.entitlement.pro';

export const STORAGE_KEYS = {
  THEME_MODE: 'kitsos_theme_mode',
  COUNTRY_CODE: 'kitsos_country_code',
  COUNTRY_MANUAL: 'kitsos_country_manual',
  LANGUAGE: 'kitsos_language',
  WAYPOINTS: 'kitsos_waypoints',
  CHECKLIST_DONE: 'kitsos_checklist_done',
} as const;

export interface VerifiedEntitlementRecord {
  productId: string;
  purchaseToken: string;
  transactionDate: number;
  verifiedAt: number;
}

let mmkvInstance: MMKV | null = null;
const memoryFallback = new Map<string, string>();

function generateRandomKey(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  let result = '';
  for (let i = 0; i < 16; i += 1) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

async function getOrCreateEncryptionKey(): Promise<string> {
  const existing = await Keychain.getGenericPassword({ service: MMKV_KEY_SERVICE });
  if (existing && existing.password) {
    return existing.password;
  }
  const nextKey = generateRandomKey();
  await Keychain.setGenericPassword('mmkv', nextKey, {
    service: MMKV_KEY_SERVICE,
    accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
  });
  return nextKey;
}

/**
 * Inicializa almacenamiento cifrado MMKV con llave protegida en Android Keystore / iOS Keychain.
 */
export async function initSecureStorage(): Promise<void> {
  if (mmkvInstance) {
    return;
  }
  try {
    const encryptionKey = await getOrCreateEncryptionKey();
    mmkvInstance = createMMKV({
      id: 'condor-kitsos-encrypted',
      encryptionKey,
    });
  } catch {
    mmkvInstance = null;
  }
}

export const secureStorage = {
  getString(key: string): string | undefined {
    if (mmkvInstance) {
      return mmkvInstance.getString(key);
    }
    return memoryFallback.get(key);
  },

  setString(key: string, value: string): void {
    if (mmkvInstance) {
      mmkvInstance.set(key, value);
    } else {
      memoryFallback.set(key, value);
    }
  },

  delete(key: string): void {
    if (mmkvInstance) {
      mmkvInstance.remove(key);
    } else {
      memoryFallback.delete(key);
    }
  },

  async saveVerifiedEntitlement(record: VerifiedEntitlementRecord): Promise<void> {
    await Keychain.setGenericPassword(record.productId, JSON.stringify(record), {
      service: ENTITLEMENT_SERVICE,
      accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
    });
  },

  async getVerifiedEntitlement(): Promise<VerifiedEntitlementRecord | null> {
    try {
      const credentials = await Keychain.getGenericPassword({
        service: ENTITLEMENT_SERVICE,
      });
      if (!credentials || !credentials.password) {
        return null;
      }
      const parsed = JSON.parse(credentials.password) as VerifiedEntitlementRecord;
      if (parsed.productId && parsed.purchaseToken) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  },

  async clearVerifiedEntitlement(): Promise<void> {
    try {
      await Keychain.resetGenericPassword({ service: ENTITLEMENT_SERVICE });
    } catch {
      // Ignore if not present
    }
  },
};
