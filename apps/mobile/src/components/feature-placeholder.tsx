import { colors, spacing } from '@fittrack/design-tokens';
import { StyleSheet, Text, View } from 'react-native';

import { InfoCard, Screen, sharedStyles } from '@/components/ui';

export function FeaturePlaceholder({
  eyebrow,
  title,
  description,
  nextItems,
}: {
  eyebrow: string;
  title: string;
  description: string;
  nextItems: string[];
}) {
  return (
    <Screen>
      <View style={styles.header}>
        <Text style={sharedStyles.eyebrow}>{eyebrow}</Text>
        <Text style={sharedStyles.title}>{title}</Text>
        <Text style={sharedStyles.subtitle}>{description}</Text>
      </View>
      <InfoCard>
        <Text style={sharedStyles.sectionTitle}>Sắp triển khai trong vertical slice</Text>
        {nextItems.map((item, index) => (
          <View key={item} style={styles.item}>
            <View style={styles.number}>
              <Text style={styles.numberLabel}>{index + 1}</Text>
            </View>
            <Text style={[sharedStyles.body, styles.itemCopy]}>{item}</Text>
          </View>
        ))}
      </InfoCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.sm,
    paddingTop: spacing.sm,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  number: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: colors.primarySoft,
  },
  numberLabel: {
    color: colors.primaryStrong,
    fontWeight: '800',
  },
  itemCopy: {
    flex: 1,
  },
});
