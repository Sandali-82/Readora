import { Pressable, StyleSheet, Text, View } from 'react-native';
import { theme } from '@/theme';

type Props = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
};

// Without onPress the chip is only a label (subjects on the details screen).
// With onPress it is a button with a 48dp touch target (filter chips in search).
export default function Chip({ label, selected = false, onPress }: Props) {
  const text = (
    <Text style={[styles.label, selected && styles.labelSelected]}>
      {label}
    </Text>
  );

  if (!onPress) {
    return (
      <View style={[styles.chip, selected && styles.chipSelected]}>{text}</View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, styles.pressable, selected && styles.chipSelected]}
    >
      {text}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.lavender,
  },
  pressable: {
    minHeight: theme.touchTarget,
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: theme.colors.primary,
  },
  label: {
    ...theme.typography.caption,
    fontWeight: theme.typography.subheading.fontWeight,
    color: theme.colors.primary,
  },
  labelSelected: {
    color: theme.colors.onPrimary,
  },
});