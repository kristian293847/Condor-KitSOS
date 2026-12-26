import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import './src/i18n';
import { EntitlementProvider } from './src/hooks/useEntitlement';
import { RegionProvider } from './src/hooks/useRegion';
import { RootNavigator } from './src/navigation/RootNavigator';
import { initSecureStorage } from './src/security/secureStorage';
import { PALETTES } from './src/theme/palettes';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';

const AppShell: React.FC = () => {
  const { colors } = useTheme();
  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <RootNavigator />
    </SafeAreaView>
  );
};

export default function App(): React.JSX.Element {
  const [storageReady, setStorageReady] = useState(false);

  useEffect(() => {
    initSecureStorage().finally(() => {
      setStorageReady(true);
    });
  }, []);

  if (!storageReady) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color={PALETTES.forest.primaryBright} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <RegionProvider>
          <EntitlementProvider>
            <AppShell />
          </EntitlementProvider>
        </RegionProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  splash: {
    flex: 1,
    backgroundColor: PALETTES.forest.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
