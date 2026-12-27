import { StyleSheet, Text, View } from 'react-native';

import { KrishnaFluteIllustration } from '@/components/DivineArtwork';
import { DivineCard } from '@/components/DivineCard';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { Spacing, Typography } from '@/constants/theme';
import { DAILY_GITA_QUOTES } from '@/features/divine/quotes';
import { useMadhavaTheme } from '@/hooks/useMadhavaTheme';

export default function DivineSpaceScreen() {
  const { palette } = useMadhavaTheme();

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={[Typography.label, { color: palette.gold }]}>
          SACRED SANCTUARY
        </Text>
        <Text style={[Typography.h1, { color: palette.text }]}>
          Divine Space
        </Text>
      </View>

      <View style={styles.artWrap}>
        <KrishnaFluteIllustration width={220} height={220} />
      </View>

      <SectionHeader title="Timeless Wisdom" />
      <View style={styles.quoteList}>
        {DAILY_GITA_QUOTES.map((quote) => (
          <DivineCard key={quote.id} accent="gold" style={styles.quoteCard}>
            <Text style={[Typography.bodyMedium, styles.quoteText, { color: palette.text }]}>
              “{quote.text}”
            </Text>
            <Text style={[Typography.caption, styles.source, { color: palette.gold }]}>
              — {quote.source}
            </Text>
            <Text style={[Typography.caption, { color: palette.textSecondary }]}>
              {quote.reflection}
            </Text>
          </DivineCard>
        ))}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 2,
  },
  artWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
  },
  quoteList: {
    gap: Spacing.md,
  },
  quoteCard: {
    gap: Spacing.sm,
  },
  quoteText: {
    fontStyle: 'italic',
  },
  source: {
    fontWeight: '700',
  },
});
