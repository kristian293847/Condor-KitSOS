import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ShieldCheck } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/ThemeContext';
import { useEntitlement } from '../hooks/useEntitlement';

export const PaywallCard: React.FC = () => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { priceLabel, purchasePro, restorePurchases } = useEntitlement();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surfaceElevated,
          borderColor: colors.accent,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <ShieldCheck size={20} color={colors.accentBright} />
        <Text style={[styles.title, { color: colors.accentBright }]}>
          {t('guides.paywallTitle')}
        </Text>
      </View>

      <Text style={[styles.description, { color: colors.textMuted }]}>
        {t('guides.paywallDesc')}
      </Text>

      <Pressable
        onPress={purchasePro}
        style={({ pressed }) => [
          styles.primaryButton,
          { backgroundColor: colors.accent, opacity: pressed ? 0.85 : 1 },
        ]}
      >
        <Text style={[styles.primaryButtonText, { color: colors.onAccent }]}>
          {priceLabel
            ? `${t('guides.unlockCta')} (${priceLabel})`
            : t('guides.unlockCta')}
        </Text>
      </Pressable>

      <Pressable
        onPress={restorePurchases}
        style={({ pressed }) => [
          styles.secondaryButton,
          { borderColor: colors.border, opacity: pressed ? 0.75 : 1 },
        ]}
      >
        <Text style={[styles.secondaryButtonText, { color: colors.text }]}>
          {t('guides.restoreCta')}
        </Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
  },
  description: {
    fontSize: 13,
    lineHeight: 19,
  },
  primaryButton: {
    minHeight: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    marginTop: 4,
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryButton: {
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  secondaryButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
