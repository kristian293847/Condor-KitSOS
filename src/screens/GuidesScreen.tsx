import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  ArrowLeft,
  BookOpen,
  CheckSquare,
  ChevronRight,
  Lock,
  Square,
} from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { PaywallCard } from '../components/PaywallCard';
import {
  EMERGENCY_CHECKLIST,
  FREE_GUIDES,
  GuideItem,
} from '../data/free';
import { PRO_GUIDE_MODULES, ProGuideModule } from '../data/pro';
import { useEntitlement } from '../hooks/useEntitlement';
import { useRegion } from '../hooks/useRegion';
import { secureStorage, STORAGE_KEYS } from '../security/secureStorage';
import { useTheme } from '../theme/ThemeContext';

type ActiveDetail =
  | { kind: 'free_guide'; guide: GuideItem }
  | { kind: 'checklist' }
  | { kind: 'pro_module'; module: ProGuideModule }
  | null;

export const GuidesScreen: React.FC = () => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { isPro } = useEntitlement();
  const { country, language } = useRegion();

  const [detail, setDetail] = useState<ActiveDetail>(null);
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  useEffect(() => {
    const saved = secureStorage.getString(STORAGE_KEYS.CHECKLIST_DONE);
    if (saved) {
      try {
        setCheckedIds(JSON.parse(saved) as string[]);
      } catch {
        setCheckedIds([]);
      }
    }
  }, []);

  const toggleChecklistItem = (id: string) => {
    const next = checkedIds.includes(id)
      ? checkedIds.filter(item => item !== id)
      : [...checkedIds, id];
    setCheckedIds(next);
    secureStorage.setString(STORAGE_KEYS.CHECKLIST_DONE, JSON.stringify(next));
  };

  if (detail) {
    return (
      <ScrollView
        style={[styles.screen, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.content}
      >
        <Pressable
          onPress={() => setDetail(null)}
          style={[
            styles.backButton,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <ArrowLeft size={18} color={colors.text} />
          <Text style={[styles.backText, { color: colors.text }]}>
            {t('guides.back')}
          </Text>
        </Pressable>

        {detail.kind === 'free_guide' && (
          <View style={styles.detailStack}>
            <Text style={[styles.title, { color: colors.text }]}>
              {detail.guide.title[language]}
            </Text>
            <Text style={[styles.caption, { color: colors.textMuted }]}>
              {detail.guide.summary[language]}
            </Text>
            {detail.guide.sections.map((section, idx) => (
              <View
                key={idx}
                style={[
                  styles.card,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.itemTitle, { color: colors.primaryBright }]}>
                  {section.heading[language]}
                </Text>
                <Text style={[styles.bodyText, { color: colors.text }]}>
                  {section.body[language]}
                </Text>
              </View>
            ))}
          </View>
        )}

        {detail.kind === 'checklist' && (
          <View style={styles.detailStack}>
            <View style={styles.rowBetween}>
              <Text style={[styles.title, { color: colors.text }]}>
                Checklist 72h
              </Text>
              <Text style={[styles.progressBadge, { color: colors.primaryBright }]}>
                {t('guides.checklistProgress', {
                  done: checkedIds.length,
                  total: EMERGENCY_CHECKLIST.length,
                })}
              </Text>
            </View>

            {EMERGENCY_CHECKLIST.map(item => {
              const checked = checkedIds.includes(item.id);
              return (
                <Pressable
                  key={item.id}
                  onPress={() => toggleChecklistItem(item.id)}
                  style={[
                    styles.checkRow,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  {checked ? (
                    <CheckSquare size={20} color={colors.primaryBright} />
                  ) : (
                    <Square size={20} color={colors.textMuted} />
                  )}
                  <Text
                    style={[
                      styles.checkLabel,
                      {
                        color: checked ? colors.textMuted : colors.text,
                        textDecorationLine: checked ? 'line-through' : 'none',
                      },
                    ]}
                  >
                    {item.label[language]}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}

        {detail.kind === 'pro_module' && (
          <View style={styles.detailStack}>
            <Text style={[styles.title, { color: colors.text }]}>
              {detail.module.title[language]}
            </Text>
            {detail.module.regionAware && (
              <Text style={[styles.regionTag, { color: colors.accentBright }]}>
                {t('guides.regionFilter', { country: country.name[language] })}
              </Text>
            )}
            <Text style={[styles.caption, { color: colors.textMuted }]}>
              {t('guides.placeholderNotice')}
            </Text>
            {detail.module.placeholderItems.map((entry, idx) => (
              <View
                key={idx}
                style={[
                  styles.card,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.itemTitle, { color: colors.accentBright }]}>
                  {entry.heading[language]}
                </Text>
                <Text style={[styles.bodyText, { color: colors.text }]}>
                  {entry.detail[language]}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {t('guides.subtitle')}
          </Text>
          <Text style={[styles.title, { color: colors.text }]}>
            {t('guides.title')}
          </Text>
        </View>
        <View
          style={[
            styles.tierBadge,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text
            style={[
              styles.tierBadgeText,
              { color: isPro ? colors.accentBright : colors.primaryBright },
            ]}
          >
            {isPro ? t('guides.proBadge') : t('guides.freeBadge')}
          </Text>
        </View>
      </View>

      {/* Free Section */}
      <View style={styles.sectionBlock}>
        <Text style={[styles.sectionHeader, { color: colors.primaryBright }]}>
          {t('guides.freeSection')}
        </Text>

        {FREE_GUIDES.map(guide => (
          <Pressable
            key={guide.id}
            onPress={() => setDetail({ kind: 'free_guide', guide })}
            style={[
              styles.itemCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <BookOpen size={20} color={colors.primaryBright} />
            <View style={styles.itemBody}>
              <Text style={[styles.itemTitle, { color: colors.text }]}>
                {guide.title[language]}
              </Text>
              <Text style={[styles.itemSummary, { color: colors.textMuted }]}>
                {guide.summary[language]}
              </Text>
            </View>
            <ChevronRight size={18} color={colors.textMuted} />
          </Pressable>
        ))}

        <Pressable
          onPress={() => setDetail({ kind: 'checklist' })}
          style={[
            styles.itemCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <CheckSquare size={20} color={colors.primaryBright} />
          <View style={styles.itemBody}>
            <Text style={[styles.itemTitle, { color: colors.text }]}>
              Checklist Mochila 72h
            </Text>
            <Text style={[styles.itemSummary, { color: colors.textMuted }]}>
              {t('guides.checklistProgress', {
                done: checkedIds.length,
                total: EMERGENCY_CHECKLIST.length,
              })}
            </Text>
          </View>
          <ChevronRight size={18} color={colors.textMuted} />
        </Pressable>
      </View>

      {/* Pro Section */}
      <View style={styles.sectionBlock}>
        <Text style={[styles.sectionHeader, { color: colors.accentBright }]}>
          {t('guides.proSection')}
        </Text>

        {!isPro && <PaywallCard />}

        {PRO_GUIDE_MODULES.map(module => (
          <Pressable
            key={module.id}
            onPress={() => {
              if (isPro) {
                setDetail({ kind: 'pro_module', module });
              }
            }}
            style={[
              styles.itemCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                opacity: isPro ? 1 : 0.72,
              },
            ]}
          >
            <View style={styles.itemBody}>
              <Text style={[styles.itemTitle, { color: colors.text }]}>
                {module.title[language]}
              </Text>
              <Text style={[styles.itemSummary, { color: colors.textMuted }]}>
                {module.summary[language]}
              </Text>
              {module.regionAware && (
                <Text style={[styles.regionHint, { color: colors.accentBright }]}>
                  {t('guides.regionFilter', { country: country.name[language] })}
                </Text>
              )}
            </View>
            {isPro ? (
              <ChevronRight size={18} color={colors.accentBright} />
            ) : (
              <Lock size={18} color={colors.textMuted} />
            )}
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16, gap: 16, paddingBottom: 28 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subtitle: { fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 },
  title: { fontSize: 22, fontWeight: '700', marginTop: 2 },
  tierBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  tierBadgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  sectionBlock: { gap: 10 },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 12,
    minHeight: 64,
  },
  itemBody: { flex: 1, gap: 3 },
  itemTitle: { fontSize: 14, fontWeight: '700' },
  itemSummary: { fontSize: 12, lineHeight: 17 },
  regionHint: { fontSize: 11, fontWeight: '600', marginTop: 2 },
  backButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  backText: { fontSize: 13, fontWeight: '600' },
  detailStack: { gap: 12 },
  card: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 8 },
  caption: { fontSize: 13, lineHeight: 18 },
  bodyText: { fontSize: 13, lineHeight: 20 },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressBadge: { fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    minHeight: 52,
  },
  checkLabel: { flex: 1, fontSize: 13, fontWeight: '500' },
  regionTag: { fontSize: 12, fontWeight: '700' },
});
