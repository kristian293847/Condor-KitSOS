import React, { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MapPin, Plus, Trash2 } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { CompassDial } from '../components/CompassDial';
import { useCompass } from '../hooks/useCompass';
import { useLocation } from '../hooks/useLocation';
import { useRegion } from '../hooks/useRegion';
import { secureStorage, STORAGE_KEYS } from '../security/secureStorage';
import {
  distanceMeters,
  formatAltitude,
  formatDistance,
  latLonToUtm,
} from '../services/utmConverter';
import { useTheme } from '../theme/ThemeContext';

interface Waypoint {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  createdAt: number;
}

export const OrientationScreen: React.FC = () => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { country } = useRegion();
  const compass = useCompass();
  const location = useLocation();

  const [coordFormat, setCoordFormat] = useState<'DEC' | 'UTM'>('DEC');
  const [waypoints, setWaypoints] = useState<Waypoint[]>([]);
  const [waypointName, setWaypointName] = useState('');

  useEffect(() => {
    const raw = secureStorage.getString(STORAGE_KEYS.WAYPOINTS);
    if (raw) {
      try {
        setWaypoints(JSON.parse(raw) as Waypoint[]);
      } catch {
        setWaypoints([]);
      }
    }
  }, []);

  const persistWaypoints = (next: Waypoint[]) => {
    setWaypoints(next);
    secureStorage.setString(STORAGE_KEYS.WAYPOINTS, JSON.stringify(next));
  };

  const handleAddWaypoint = () => {
    if (location.latitude === null || location.longitude === null) {
      return;
    }
    const trimmed = waypointName.trim();
    const label = trimmed || `WP-${waypoints.length + 1}`;
    const next: Waypoint[] = [
      {
        id: `${Date.now()}`,
        name: label,
        latitude: location.latitude,
        longitude: location.longitude,
        createdAt: Date.now(),
      },
      ...waypoints,
    ];
    persistWaypoints(next);
    setWaypointName('');
  };

  const handleDeleteWaypoint = (id: string) => {
    persistWaypoints(waypoints.filter(wp => wp.id !== id));
  };

  const hasCoords = location.latitude !== null && location.longitude !== null;
  const utm = hasCoords
    ? latLonToUtm(location.latitude as number, location.longitude as number)
    : null;

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {t('orientation.subtitle')}
          </Text>
          <Text style={[styles.title, { color: colors.text }]}>
            {t('orientation.title')}
          </Text>
        </View>
        <View
          style={[
            styles.badge,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.badgeText, { color: colors.primaryBright }]}>
            {location.accuracy !== null
              ? `GPS ±${formatDistance(location.accuracy, country.unitSystem)}`
              : t('app.offlineBadge')}
          </Text>
        </View>
      </View>

      {/* Compass Card */}
      <View
        style={[
          styles.card,
          styles.compassCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <CompassDial heading={compass.heading} />
        <Text style={[styles.headingText, { color: colors.text }]}>
          {String(compass.heading).padStart(3, '0')}° {compass.cardinal}
        </Text>
        <Text style={[styles.caption, { color: colors.textMuted }]}>
          {compass.available
            ? t('orientation.magneticNorth')
            : t('orientation.sensorUnavailable')}
        </Text>
      </View>

      {/* GPS Coordinates Card */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.rowBetween}>
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
            {coordFormat === 'DEC' ? t('orientation.decimal') : t('orientation.utm')}
          </Text>
          <Pressable
            onPress={() => setCoordFormat(prev => (prev === 'DEC' ? 'UTM' : 'DEC'))}
            style={[
              styles.chipButton,
              { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.chipText, { color: colors.accentBright }]}>
              {t('orientation.switchFormat', {
                format: coordFormat === 'DEC' ? 'UTM' : 'DEC',
              })}
            </Text>
          </Pressable>
        </View>

        {!hasCoords ? (
          <View style={styles.emptyGps}>
            <Text style={[styles.caption, { color: colors.textMuted }]}>
              {location.permissionStatus === 'denied'
                ? t('orientation.gpsDenied')
                : t('orientation.gpsWaiting')}
            </Text>
            {location.permissionStatus === 'denied' && (
              <Pressable
                onPress={location.requestPermission}
                style={[styles.smallBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={[styles.smallBtnText, { color: colors.onPrimary }]}>
                  {t('settings.request')}
                </Text>
              </Pressable>
            )}
          </View>
        ) : coordFormat === 'DEC' ? (
          <View style={styles.coordGrid}>
            <View
              style={[
                styles.coordBox,
                { backgroundColor: colors.background, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.coordLabel, { color: colors.textMuted }]}>
                {t('orientation.latitude')}
              </Text>
              <Text style={[styles.coordValue, { color: colors.text }]}>
                {(location.latitude as number).toFixed(5)}°
              </Text>
            </View>
            <View
              style={[
                styles.coordBox,
                { backgroundColor: colors.background, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.coordLabel, { color: colors.textMuted }]}>
                {t('orientation.longitude')}
              </Text>
              <Text style={[styles.coordValue, { color: colors.text }]}>
                {(location.longitude as number).toFixed(5)}°
              </Text>
            </View>
          </View>
        ) : (
          <View style={styles.coordGrid}>
            <View
              style={[
                styles.coordBox,
                { backgroundColor: colors.background, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.coordLabel, { color: colors.textMuted }]}>
                {t('orientation.zone')} / {t('orientation.easting')}
              </Text>
              <Text style={[styles.coordValue, { color: colors.text }]}>
                {utm?.zoneNumber}
                {utm?.zoneLetter} {utm?.easting} E
              </Text>
            </View>
            <View
              style={[
                styles.coordBox,
                { backgroundColor: colors.background, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.coordLabel, { color: colors.textMuted }]}>
                {t('orientation.northing')}
              </Text>
              <Text style={[styles.coordValue, { color: colors.text }]}>
                {utm?.northing} N
              </Text>
            </View>
          </View>
        )}

        <View style={[styles.metaRow, { borderTopColor: colors.border }]}>
          <Text style={[styles.caption, { color: colors.textMuted }]}>
            {t('orientation.altitude')}:{' '}
            <Text style={[styles.monoBold, { color: colors.text }]}>
              {formatAltitude(location.altitude, country.unitSystem)}
            </Text>
          </Text>
          <Text style={[styles.caption, { color: colors.textMuted }]}>
            {t('orientation.units')}:{' '}
            <Text style={[styles.monoBold, { color: colors.text }]}>
              {country.unitSystem === 'metric'
                ? t('orientation.metric')
                : t('orientation.imperial')}
            </Text>
          </Text>
        </View>
      </View>

      {/* Waypoints Card */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.rowBetween}>
          <View style={styles.inlineIcon}>
            <MapPin size={16} color={colors.accentBright} />
            <Text style={[styles.sectionLabel, { color: colors.text }]}>
              {t('orientation.waypointsTitle')}
            </Text>
          </View>
        </View>

        <View style={styles.waypointInputRow}>
          <TextInput
            value={waypointName}
            onChangeText={setWaypointName}
            placeholder={t('orientation.waypointPlaceholder')}
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
          />
          <Pressable
            onPress={handleAddWaypoint}
            disabled={!hasCoords}
            style={({ pressed }) => [
              styles.addButton,
              {
                backgroundColor: hasCoords ? colors.primary : colors.surfaceElevated,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Plus size={18} color={colors.onPrimary} />
          </Pressable>
        </View>

        {waypoints.length === 0 ? (
          <Text style={[styles.caption, { color: colors.textMuted }]}>
            {t('orientation.noWaypoints')}
          </Text>
        ) : (
          <View style={styles.waypointList}>
            {waypoints.map(wp => {
              const dist = hasCoords
                ? formatDistance(
                    distanceMeters(
                      location.latitude as number,
                      location.longitude as number,
                      wp.latitude,
                      wp.longitude,
                    ),
                    country.unitSystem,
                  )
                : '--';

              return (
                <View
                  key={wp.id}
                  style={[
                    styles.waypointRow,
                    { backgroundColor: colors.background, borderColor: colors.border },
                  ]}
                >
                  <View style={styles.waypointInfo}>
                    <Text style={[styles.waypointName, { color: colors.text }]}>
                      {wp.name}
                    </Text>
                    <Text style={[styles.waypointCoords, { color: colors.textMuted }]}>
                      {wp.latitude.toFixed(5)}, {wp.longitude.toFixed(5)}
                    </Text>
                  </View>
                  <Text style={[styles.waypointDist, { color: colors.accentBright }]}>
                    {dist}
                  </Text>
                  <Pressable
                    onPress={() => handleDeleteWaypoint(wp.id)}
                    hitSlop={10}
                    style={styles.deleteBtn}
                  >
                    <Trash2 size={16} color={colors.textMuted} />
                  </Pressable>
                </View>
              );
            })}
          </View>
        )}
      </View>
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
  subtitle: { fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 },
  title: { fontSize: 22, fontWeight: '700', marginTop: 2 },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  badgeText: { fontSize: 11, fontWeight: '700', fontVariant: ['tabular-nums'] },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  compassCard: { alignItems: 'center' },
  headingText: {
    fontSize: 28,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    letterSpacing: 1,
  },
  caption: { fontSize: 12 },
  sectionLabel: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase' },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  inlineIcon: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  chipButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  chipText: { fontSize: 11, fontWeight: '700' },
  emptyGps: { gap: 8, alignItems: 'flex-start' },
  smallBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  smallBtnText: { fontSize: 12, fontWeight: '700' },
  coordGrid: { flexDirection: 'row', gap: 10 },
  coordBox: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    padding: 10,
    gap: 4,
  },
  coordLabel: { fontSize: 11, textTransform: 'uppercase' },
  coordValue: { fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'] },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
  },
  monoBold: { fontWeight: '700', fontVariant: ['tabular-nums'] },
  waypointInputRow: { flexDirection: 'row', gap: 8 },
  input: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 13,
  },
  addButton: {
    width: 48,
    minHeight: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waypointList: { gap: 8 },
  waypointRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    gap: 10,
  },
  waypointInfo: { flex: 1 },
  waypointName: { fontSize: 13, fontWeight: '600' },
  waypointCoords: { fontSize: 11, fontVariant: ['tabular-nums'], marginTop: 2 },
  waypointDist: { fontSize: 12, fontWeight: '700', fontVariant: ['tabular-nums'] },
  deleteBtn: { padding: 4 },
});
