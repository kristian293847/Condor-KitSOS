import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { check, PERMISSIONS, request, RESULTS } from 'react-native-permissions';
import {
  Check,
  ChevronRight,
  Globe,
  Moon,
  ShieldCheck,
  Zap,
} from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useEntitlement } from '../hooks/useEntitlement';
import { useRegion } from '../hooks/useRegion';
import {
  LANGUAGE_LABELS,
  SUPPORTED_LANGUAGES,
  SupportedLanguage,
} from '../i18n';
import { useTheme } from '../theme/ThemeContext';

export const SettingsScreen: React.FC = () => {
  const { t } = useTranslation();
  const { colors, mode, toggleNightVision, toggleUltraBattery } = useTheme();
  const {
    countries,
    country,
    language,
    isAutoDetected,
    setCountryCode,
    setLanguage,
    resetToAutoCountry,
  } = useRegion();
  const { isPro, priceLabel, purchasePro, restorePurchases } = useEntitlement();

  const [countryModalVisible, setCountryModalVisible] = useState(false);
  const [gpsGranted, setGpsGranted] = useState(false);
  const [cameraGranted, setCameraGranted] = useState(false);

  const refreshPermissions = useCallback(async () => {
    try {
      const gpsPerm =
        Platform.OS === 'android'
          ? PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION
          : PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;
      const camPerm =
        Platform.OS === 'android'
          ? PERMISSIONS.ANDROID.CAMERA
          : PERMISSIONS.IOS.CAMERA;

      const [gpsRes, camRes] = await Promise.all([
        check(gpsPerm),
        check(camPerm),
      ]);
      setGpsGranted(gpsRes === RESULTS.GRANTED);
      setCameraGranted(camRes === RESULTS.GRANTED);
    } catch {
      // Ignore check errors
    }
  }, []);

  useEffect(() => {
    refreshPermissions();
  }, [refreshPermissions]);

  const requestGps = async () => {
    const perm =
      Platform.OS === 'android'
        ? PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION
        : PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;
    await request(perm);
    refreshPermissions();
  };

  const requestCamera = async () => {
    const perm =
      Platform.OS === 'android'
        ? PERMISSIONS.ANDROID.CAMERA
        : PERMISSIONS.IOS.CAMERA;
    await request(perm);
    refreshPermissions();
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Header */}
      <View>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          {t('settings.subtitle')}
        </Text>
        <Text style={[styles.title, { color: colors.text }]}>
          {t('settings.title')}
        </Text>
      </View>

      {/* Country & Language (Americas) */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.inlineHeader}>
          <Globe size={16} color={colors.accentBright} />
          <Text style={[styles.sectionLabel, { color: colors.text }]}>
            {t('settings.regionSection')}
          </Text>
        </View>

        <Pressable
          onPress={() => setCountryModalVisible(true)}
          style={[
            styles.selectRow,
            { backgroundColor: colors.background, borderColor: colors.border },
          ]}
        >
          <View>
            <Text style={[styles.rowLabel, { color: colors.text }]}>
              {t('settings.country')}
            </Text>
            <Text style={[styles.rowSub, { color: colors.textMuted }]}>
              {country.name[language]} ({country.code})
              {isAutoDetected ? ` · ${t('settings.autoDetected')}` : ''}
            </Text>
          </View>
          <ChevronRight size={18} color={colors.textMuted} />
        </Pressable>

        {!isAutoDetected && (
          <Pressable
            onPress={resetToAutoCountry}
            style={[
              styles.autoBtn,
              { borderColor: colors.border, backgroundColor: colors.surfaceElevated },
            ]}
          >
            <Text style={[styles.autoBtnText, { color: colors.primaryBright }]}>
              {t('settings.autoDetected')}
            </Text>
          </Pressable>
        )}

        <View style={styles.langBlock}>
          <Text style={[styles.rowLabel, { color: colors.text }]}>
            {t('settings.language')}
          </Text>
          <View style={styles.langGrid}>
            {SUPPORTED_LANGUAGES.map((lang: SupportedLanguage) => {
              const active = language === lang;
              return (
                <Pressable
                  key={lang}
                  onPress={() => setLanguage(lang)}
                  style={[
                    styles.langChip,
                    {
                      backgroundColor: active
                        ? colors.primary
                        : colors.background,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.langChipText,
                      { color: active ? colors.onPrimary : colors.text },
                    ]}
                  >
                    {LANGUAGE_LABELS[lang]}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={[styles.metaRow, { borderTopColor: colors.border }]}>
          <Text style={[styles.rowSub, { color: colors.textMuted }]}>
            {t('settings.unitSystem')}
          </Text>
          <Text style={[styles.monoValue, { color: colors.accentBright }]}>
            {country.unitSystem === 'metric'
              ? t('orientation.metric')
              : t('orientation.imperial')}
          </Text>
        </View>
      </View>

      {/* Display Modes */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.sectionLabel, { color: colors.text }]}>
          {t('settings.displaySection')}
        </Text>

        <View style={styles.switchRow}>
          <Moon size={18} color={colors.sosBright} />
          <View style={styles.switchBody}>
            <Text style={[styles.rowLabel, { color: colors.text }]}>
              {t('settings.nightVision')}
            </Text>
            <Text style={[styles.rowSub, { color: colors.textMuted }]}>
              {t('settings.nightVisionDesc')}
            </Text>
          </View>
          <Switch
            value={mode === 'nightVision'}
            onValueChange={toggleNightVision}
            trackColor={{ false: colors.border, true: colors.sos }}
            thumbColor={colors.text}
          />
        </View>

        <View style={[styles.switchRow, styles.rowDivider, { borderTopColor: colors.border }]}>
          <Zap size={18} color={colors.accentBright} />
          <View style={styles.switchBody}>
            <Text style={[styles.rowLabel, { color: colors.text }]}>
              {t('settings.ultraBattery')}
            </Text>
            <Text style={[styles.rowSub, { color: colors.textMuted }]}>
              {t('settings.ultraBatteryDesc')}
            </Text>
          </View>
          <Switch
            value={mode === 'ultraBattery'}
            onValueChange={toggleUltraBattery}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.text}
          />
        </View>
      </View>

      {/* License / Google Play Billing */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.rowBetween}>
          <View style={styles.inlineHeader}>
            <ShieldCheck size={16} color={colors.accentBright} />
            <Text style={[styles.sectionLabel, { color: colors.text }]}>
              {t('settings.licenseSection')}
            </Text>
          </View>
          <Text
            style={[
              styles.monoValue,
              { color: isPro ? colors.primaryBright : colors.textMuted },
            ]}
          >
            {isPro ? t('settings.statusPro') : t('settings.statusFree')}
          </Text>
        </View>

        {!isPro && (
          <Pressable
            onPress={purchasePro}
            style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
          >
            <Text style={[styles.primaryBtnText, { color: colors.onAccent }]}>
              {priceLabel
                ? `${t('settings.unlockPro')} (${priceLabel})`
                : t('settings.unlockPro')}
            </Text>
          </Pressable>
        )}

        <Pressable
          onPress={restorePurchases}
          style={[
            styles.secondaryBtn,
            { backgroundColor: colors.background, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.secondaryBtnText, { color: colors.text }]}>
            {t('settings.restorePurchases')}
          </Text>
        </Pressable>
      </View>

      {/* Device Permissions */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.sectionLabel, { color: colors.text }]}>
          {t('settings.permissionsSection')}
        </Text>

        <View style={styles.permRow}>
          <Text style={[styles.rowLabel, { color: colors.text }]}>
            {t('settings.permGps')}
          </Text>
          {gpsGranted ? (
            <Text style={[styles.monoValue, { color: colors.primaryBright }]}>
              {t('settings.granted')}
            </Text>
          ) : (
            <Pressable
              onPress={requestGps}
              style={[styles.permBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.permBtnText, { color: colors.onPrimary }]}>
                {t('settings.request')}
              </Text>
            </Pressable>
          )}
        </View>

        <View style={styles.permRow}>
          <Text style={[styles.rowLabel, { color: colors.text }]}>
            {t('settings.permCamera')}
          </Text>
          {cameraGranted ? (
            <Text style={[styles.monoValue, { color: colors.primaryBright }]}>
              {t('settings.granted')}
            </Text>
          ) : (
            <Pressable
              onPress={requestCamera}
              style={[styles.permBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.permBtnText, { color: colors.onPrimary }]}>
                {t('settings.request')}
              </Text>
            </Pressable>
          )}
        </View>

        <View style={styles.permRow}>
          <Text style={[styles.rowLabel, { color: colors.text }]}>
            {t('settings.permSensors')}
          </Text>
          <Text style={[styles.monoValue, { color: colors.primaryBright }]}>
            {t('settings.ready')}
          </Text>
        </View>

        <View style={styles.permRow}>
          <Text style={[styles.rowLabel, { color: colors.text }]}>
            {t('settings.permAudio')}
          </Text>
          <Text style={[styles.monoValue, { color: colors.primaryBright }]}>
            {t('settings.ready')}
          </Text>
        </View>
      </View>

      {/* Americas Country Selector Modal */}
      <Modal
        visible={countryModalVisible}
        animationType="slide"
        onRequestClose={() => setCountryModalVisible(false)}
      >
        <View
          style={[styles.modalContainer, { backgroundColor: colors.background }]}
        >
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {t('settings.selectCountry')}
            </Text>
            <Pressable
              onPress={() => setCountryModalVisible(false)}
              style={[
                styles.closeModalBtn,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.closeModalText, { color: colors.text }]}>
                {t('settings.close')}
              </Text>
            </Pressable>
          </View>

          <FlatList
            data={countries}
            keyExtractor={item => item.code}
            contentContainerStyle={styles.modalList}
            renderItem={({ item }) => {
              const selected = item.code === country.code;
              return (
                <Pressable
                  onPress={() => {
                    setCountryCode(item.code);
                    setCountryModalVisible(false);
                  }}
                  style={[
                    styles.countryOption,
                    {
                      backgroundColor: selected
                        ? colors.surfaceElevated
                        : colors.surface,
                      borderColor: selected ? colors.primaryBright : colors.border,
                    },
                  ]}
                >
                  <View>
                    <Text style={[styles.rowLabel, { color: colors.text }]}>
                      {item.name[language]} ({item.code})
                    </Text>
                    <Text style={[styles.rowSub, { color: colors.textMuted }]}>
                      {item.emergencyNumbers.map(n => n.number).join(' · ')}
                    </Text>
                  </View>
                  {selected && <Check size={18} color={colors.primaryBright} />}
                </Pressable>
              );
            }}
          />
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16, gap: 14, paddingBottom: 28 },
  subtitle: { fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 },
  title: { fontSize: 22, fontWeight: '700', marginTop: 2 },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 12 },
  inlineHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sectionLabel: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase' },
  selectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    minHeight: 54,
  },
  autoBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  autoBtnText: { fontSize: 11, fontWeight: '700' },
  rowLabel: { fontSize: 14, fontWeight: '600' },
  rowSub: { fontSize: 12, marginTop: 2 },
  langBlock: { gap: 8 },
  langGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  langChip: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    minWidth: '47%',
    alignItems: 'center',
  },
  langChipText: { fontSize: 13, fontWeight: '600' },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
  },
  monoValue: { fontSize: 12, fontWeight: '700' },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowDivider: { paddingTop: 12, borderTopWidth: 1 },
  switchBody: { flex: 1 },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  primaryBtn: {
    minHeight: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { fontSize: 14, fontWeight: '700' },
  secondaryBtn: {
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: { fontSize: 13, fontWeight: '600' },
  permRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 34,
  },
  permBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  permBtnText: { fontSize: 12, fontWeight: '700' },
  modalContainer: { flex: 1, paddingTop: 48 },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  modalTitle: { fontSize: 17, fontWeight: '700' },
  closeModalBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  closeModalText: { fontSize: 12, fontWeight: '700' },
  modalList: { padding: 16, gap: 8 },
  countryOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
});
