import React, { useEffect, useState } from 'react';
import {
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import DeviceInfo from 'react-native-device-info';
import {
  Flashlight,
  MessageSquare,
  Phone,
  Radio,
  Sun,
  Volume2,
} from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useLocation } from '../hooks/useLocation';
import { useMorseTorch } from '../hooks/useMorseTorch';
import { useRegion } from '../hooks/useRegion';
import { formatAltitude } from '../services/utmConverter';
import {
  releaseEmergencyWhistle,
  startEmergencyWhistle,
  stopEmergencyWhistle,
} from '../services/whistleService';
import { useTheme } from '../theme/ThemeContext';

export const SOSScreen: React.FC = () => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { country, language } = useRegion();
  const location = useLocation();
  const { torchOn, morseActive, toggleTorch, toggleMorse } = useMorseTorch();

  const [whistleOn, setWhistleOn] = useState(false);
  const [signalVisible, setSignalVisible] = useState(false);
  const [batteryPct, setBatteryPct] = useState<number>(100);

  useEffect(() => {
    DeviceInfo.getBatteryLevel()
      .then(level => {
        if (typeof level === 'number' && level >= 0) {
          setBatteryPct(Math.round(level * 100));
        }
      })
      .catch(() => {
        setBatteryPct(100);
      });

    return () => {
      releaseEmergencyWhistle();
    };
  }, []);

  const handleToggleWhistle = async () => {
    if (whistleOn) {
      stopEmergencyWhistle();
      setWhistleOn(false);
      return;
    }
    const started = await startEmergencyWhistle();
    setWhistleOn(started);
  };

  const coordsText =
    location.latitude !== null && location.longitude !== null
      ? `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`
      : t('sos.smsNoGps');

  const altText = formatAltitude(location.altitude, country.unitSystem);

  const smsBody = t('sos.smsTemplate', {
    coords: coordsText,
    alt: altText,
    battery: batteryPct,
  });

  const handleOpenSms = () => {
    const separator = Platform.OS === 'ios' ? '&' : '?';
    const url = `sms:${separator}body=${encodeURIComponent(smsBody)}`;
    Linking.openURL(url).catch(() => {});
  };

  const handleCallNumber = (phoneNumber: string) => {
    const sanitized = phoneNumber.replace(/[^0-9+]/g, '');
    Linking.openURL(`tel:${sanitized}`).catch(() => {});
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.subtitle, { color: colors.sosBright }]}>
            {t('sos.subtitle')}
          </Text>
          <Text style={[styles.title, { color: colors.text }]}>
            {t('sos.title')}
          </Text>
        </View>
        <View
          style={[
            styles.countryBadge,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.countryBadgeText, { color: colors.accentBright }]}>
            {country.name[language]}
          </Text>
        </View>
      </View>

      {/* 2x2 Tactical Grid */}
      <View style={styles.grid}>
        <Pressable
          onPress={toggleTorch}
          style={[
            styles.tile,
            {
              backgroundColor: torchOn ? colors.accent : colors.surface,
              borderColor: torchOn ? colors.accent : colors.border,
            },
          ]}
        >
          <View style={styles.tileTop}>
            <Flashlight
              size={22}
              color={torchOn ? colors.onAccent : colors.accentBright}
            />
            <Text
              style={[
                styles.tileStatus,
                { color: torchOn ? colors.onAccent : colors.textMuted },
              ]}
            >
              {torchOn ? t('sos.on') : t('sos.off')}
            </Text>
          </View>
          <Text
            style={[
              styles.tileTitle,
              { color: torchOn ? colors.onAccent : colors.text },
            ]}
          >
            {t('sos.flashlight')}
          </Text>
          <Text
            style={[
              styles.tileDesc,
              { color: torchOn ? colors.onAccent : colors.textMuted },
            ]}
          >
            {t('sos.flashlightDesc')}
          </Text>
        </Pressable>

        <Pressable
          onPress={toggleMorse}
          style={[
            styles.tile,
            {
              backgroundColor: morseActive ? colors.sos : colors.surface,
              borderColor: morseActive ? colors.sos : colors.border,
            },
          ]}
        >
          <View style={styles.tileTop}>
            <Radio
              size={22}
              color={morseActive ? colors.onSos : colors.sosBright}
            />
            <Text
              style={[
                styles.tileStatus,
                { color: morseActive ? colors.onSos : colors.sosBright },
              ]}
            >
              {morseActive ? t('sos.active') : t('sos.ready')}
            </Text>
          </View>
          <Text
            style={[
              styles.tileTitle,
              { color: morseActive ? colors.onSos : colors.text },
            ]}
          >
            {t('sos.morseSos')}
          </Text>
          <Text
            style={[
              styles.tileDesc,
              { color: morseActive ? colors.onSos : colors.textMuted },
            ]}
          >
            {t('sos.morseDesc')}
          </Text>
        </Pressable>

        <Pressable
          onPress={handleToggleWhistle}
          style={[
            styles.tile,
            {
              backgroundColor: whistleOn ? colors.sos : colors.surface,
              borderColor: whistleOn ? colors.sos : colors.border,
            },
          ]}
        >
          <View style={styles.tileTop}>
            <Volume2
              size={22}
              color={whistleOn ? colors.onSos : colors.sosBright}
            />
            <Text
              style={[
                styles.tileStatus,
                { color: whistleOn ? colors.onSos : colors.textMuted },
              ]}
            >
              {whistleOn ? '3.2 kHz' : t('sos.off')}
            </Text>
          </View>
          <Text
            style={[
              styles.tileTitle,
              { color: whistleOn ? colors.onSos : colors.text },
            ]}
          >
            {t('sos.whistle')}
          </Text>
          <Text
            style={[
              styles.tileDesc,
              { color: whistleOn ? colors.onSos : colors.textMuted },
            ]}
          >
            {t('sos.whistleDesc')}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setSignalVisible(true)}
          style={[
            styles.tile,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.tileTop}>
            <Sun size={22} color={colors.accentBright} />
            <Text style={[styles.tileStatus, { color: colors.accentBright }]}>
              MAX
            </Text>
          </View>
          <Text style={[styles.tileTitle, { color: colors.text }]}>
            {t('sos.signalScreen')}
          </Text>
          <Text style={[styles.tileDesc, { color: colors.textMuted }]}>
            {t('sos.signalScreenDesc')}
          </Text>
        </Pressable>
      </View>

      {/* Offline SMS Generator */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.rowBetween}>
          <View style={styles.inlineIcon}>
            <MessageSquare size={16} color={colors.primaryBright} />
            <Text style={[styles.sectionLabel, { color: colors.text }]}>
              {t('sos.smsTitle')}
            </Text>
          </View>
          <Text style={[styles.hintText, { color: colors.primaryBright }]}>
            {t('sos.smsHint')}
          </Text>
        </View>

        <View
          style={[
            styles.smsPreview,
            { backgroundColor: colors.background, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.smsText, { color: colors.textMuted }]}>
            {smsBody}
          </Text>
        </View>

        <Pressable
          onPress={handleOpenSms}
          style={({ pressed }) => [
            styles.sosButton,
            { backgroundColor: colors.sos, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Text style={[styles.sosButtonText, { color: colors.onSos }]}>
            {t('sos.smsButton')}
          </Text>
        </Pressable>
      </View>

      {/* Local Emergency Directory */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.sectionLabel, { color: colors.text }]}>
          {t('sos.directoryTitle')} — {country.name[language]}
        </Text>

        <View style={styles.directoryList}>
          {country.emergencyNumbers.map(entry => (
            <Pressable
              key={entry.id}
              onPress={() => handleCallNumber(entry.number)}
              style={({ pressed }) => [
                styles.directoryRow,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <View style={styles.directoryInfo}>
                <Text style={[styles.directoryLabel, { color: colors.text }]}>
                  {t(entry.labelKey)}
                </Text>
                <Text style={[styles.directorySub, { color: colors.textMuted }]}>
                  {t('sos.call')}
                </Text>
              </View>
              <View style={[styles.callPill, { backgroundColor: colors.sos }]}>
                <Phone size={14} color={colors.onSos} />
                <Text style={[styles.callPillText, { color: colors.onSos }]}>
                  {entry.number}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Bright Signaling Screen Overlay */}
      <Modal
        visible={signalVisible}
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setSignalVisible(false)}
      >
        <View style={styles.signalModal}>
          <Text style={styles.signalModalTop}>{t('sos.signalActiveTitle')}</Text>
          <View style={styles.signalModalCenter}>
            <Text style={styles.signalModalSos}>S · O · S</Text>
            <Text style={styles.signalModalHint}>{t('sos.signalActiveHint')}</Text>
          </View>
          <Pressable
            onPress={() => setSignalVisible(false)}
            style={styles.signalCloseBtn}
          >
            <Text style={styles.signalCloseText}>{t('sos.closeSignal')}</Text>
          </Pressable>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16, gap: 14, paddingBottom: 28 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subtitle: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  title: { fontSize: 22, fontWeight: '700', marginTop: 2 },
  countryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  countryBadgeText: { fontSize: 12, fontWeight: '700' },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tile: {
    width: '48.4%',
    minHeight: 116,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    justifyContent: 'space-between',
  },
  tileTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  tileStatus: { fontSize: 11, fontWeight: '800', fontVariant: ['tabular-nums'] },
  tileTitle: { fontSize: 14, fontWeight: '700' },
  tileDesc: { fontSize: 11, marginTop: 2 },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  inlineIcon: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sectionLabel: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase' },
  hintText: { fontSize: 11, fontWeight: '600' },
  smsPreview: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
  },
  smsText: { fontSize: 12, lineHeight: 18, fontVariant: ['tabular-nums'] },
  sosButton: {
    minHeight: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sosButtonText: { fontSize: 14, fontWeight: '700' },
  directoryList: { gap: 8 },
  directoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    minHeight: 54,
  },
  directoryInfo: { flex: 1, paddingRight: 8 },
  directoryLabel: { fontSize: 14, fontWeight: '600' },
  directorySub: { fontSize: 11, marginTop: 2 },
  callPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  callPillText: { fontSize: 13, fontWeight: '800', fontVariant: ['tabular-nums'] },
  signalModal: {
    flex: 1,
    backgroundColor: '#D95D39',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 60,
  },
  signalModalTop: {
    color: '#141A15',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 2,
  },
  signalModalCenter: { alignItems: 'center', gap: 10 },
  signalModalSos: {
    color: '#141A15',
    fontSize: 56,
    fontWeight: '900',
    letterSpacing: 6,
  },
  signalModalHint: {
    color: '#141A15',
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  signalCloseBtn: {
    width: '100%',
    minHeight: 52,
    borderRadius: 14,
    backgroundColor: '#141A15',
    alignItems: 'center',
    justifyContent: 'center',
  },
  signalCloseText: { color: '#ECE8DF', fontSize: 14, fontWeight: '700' },
});
