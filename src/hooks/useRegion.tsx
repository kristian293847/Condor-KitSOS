import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as RNLocalize from 'react-native-localize';
import countriesConfig from '../data/config_paises.json';
import i18n, { SUPPORTED_LANGUAGES, SupportedLanguage } from '../i18n';
import { secureStorage, STORAGE_KEYS } from '../security/secureStorage';

export interface EmergencyNumberEntry {
  id: string;
  labelKey: string;
  number: string;
}

export interface AmericasCountry {
  code: string;
  name: Record<SupportedLanguage, string>;
  region: 'north_america' | 'central_america' | 'caribbean' | 'south_america';
  unitSystem: 'metric' | 'imperial';
  defaultLanguage: SupportedLanguage;
  emergencyNumbers: EmergencyNumberEntry[];
}

interface RegionContextValue {
  countries: AmericasCountry[];
  country: AmericasCountry;
  language: SupportedLanguage;
  isAutoDetected: boolean;
  setCountryCode: (code: string) => void;
  setLanguage: (lang: SupportedLanguage) => void;
  resetToAutoCountry: () => void;
}

const AMERICAS_COUNTRIES = countriesConfig.countries as AmericasCountry[];
const DEFAULT_CODE = countriesConfig.defaultCountryCode;

function findCountryByCode(code?: string | null): AmericasCountry | undefined {
  if (!code) {
    return undefined;
  }
  const normalized = code.toUpperCase();
  return AMERICAS_COUNTRIES.find(item => item.code === normalized);
}

function detectDeviceAmericasCountry(): AmericasCountry {
  const deviceCountry = RNLocalize.getCountry();
  const match = findCountryByCode(deviceCountry);
  if (match) {
    return match;
  }
  return findCountryByCode(DEFAULT_CODE) ?? AMERICAS_COUNTRIES[0];
}

function detectDeviceLanguage(fallbackLang: SupportedLanguage): SupportedLanguage {
  const locales = RNLocalize.getLocales();
  for (const loc of locales) {
    const code = loc.languageCode?.toLowerCase() as SupportedLanguage;
    if (SUPPORTED_LANGUAGES.includes(code)) {
      return code;
    }
  }
  return fallbackLang;
}

const RegionContext = createContext<RegionContextValue | undefined>(undefined);

export const RegionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialAuto = useMemo(() => detectDeviceAmericasCountry(), []);
  const [country, setCountry] = useState<AmericasCountry>(initialAuto);
  const [language, setLanguageState] = useState<SupportedLanguage>(() =>
    detectDeviceLanguage(initialAuto.defaultLanguage),
  );
  const [isAutoDetected, setIsAutoDetected] = useState<boolean>(true);

  useEffect(() => {
    const manualFlag = secureStorage.getString(STORAGE_KEYS.COUNTRY_MANUAL);
    const savedCode = secureStorage.getString(STORAGE_KEYS.COUNTRY_CODE);
    const savedLang = secureStorage.getString(STORAGE_KEYS.LANGUAGE) as
      | SupportedLanguage
      | undefined;

    let resolvedCountry = detectDeviceAmericasCountry();
    let auto = true;

    if (manualFlag === 'true' && savedCode) {
      const manualMatch = findCountryByCode(savedCode);
      if (manualMatch) {
        resolvedCountry = manualMatch;
        auto = false;
      }
    }

    const resolvedLang =
      savedLang && SUPPORTED_LANGUAGES.includes(savedLang)
        ? savedLang
        : detectDeviceLanguage(resolvedCountry.defaultLanguage);

    setCountry(resolvedCountry);
    setIsAutoDetected(auto);
    setLanguageState(resolvedLang);
    i18n.changeLanguage(resolvedLang);
  }, []);

  const setCountryCode = useCallback((code: string) => {
    const found = findCountryByCode(code);
    if (!found) {
      return;
    }
    setCountry(found);
    setIsAutoDetected(false);
    secureStorage.setString(STORAGE_KEYS.COUNTRY_CODE, found.code);
    secureStorage.setString(STORAGE_KEYS.COUNTRY_MANUAL, 'true');
  }, []);

  const resetToAutoCountry = useCallback(() => {
    const autoCountry = detectDeviceAmericasCountry();
    setCountry(autoCountry);
    setIsAutoDetected(true);
    secureStorage.delete(STORAGE_KEYS.COUNTRY_MANUAL);
    secureStorage.setString(STORAGE_KEYS.COUNTRY_CODE, autoCountry.code);
  }, []);

  const setLanguage = useCallback((lang: SupportedLanguage) => {
    if (!SUPPORTED_LANGUAGES.includes(lang)) {
      return;
    }
    setLanguageState(lang);
    i18n.changeLanguage(lang);
    secureStorage.setString(STORAGE_KEYS.LANGUAGE, lang);
  }, []);

  return (
    <RegionContext.Provider
      value={{
        countries: AMERICAS_COUNTRIES,
        country,
        language,
        isAutoDetected,
        setCountryCode,
        setLanguage,
        resetToAutoCountry,
      }}
    >
      {children}
    </RegionContext.Provider>
  );
};

export function useRegion(): RegionContextValue {
  const ctx = useContext(RegionContext);
  if (!ctx) {
    throw new Error('useRegion must be used inside RegionProvider');
  }
  return ctx;
}
