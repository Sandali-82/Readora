import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import AppIcon from '@/shared/components/AppIcon';
import { theme } from '@/theme';

type Props = {
  onPress: () => void;
};

// A purple banner on the home screen that invites the user to explore books.
// The whole card is one button, so the touch area is large.
export default function HomeBanner({ onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Explore books"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <Svg
        style={StyleSheet.absoluteFill}
        width="100%"
        height="100%"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <Defs>
          <LinearGradient id="banner" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={theme.colors.primary} />
            <Stop offset="1" stopColor={theme.colors.primaryLight} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100" height="100" fill="url(#banner)" />
      </Svg>

      <View pointerEvents="none" style={[styles.circle, styles.circleLarge]} />
      <View pointerEvents="none" style={[styles.circle, styles.circleSmall]} />

      <View style={styles.texts}>
        <Text style={styles.eyebrow}>DISCOVER</Text>
        <Text style={styles.title}>Read more,{'\n'}Dream bigger</Text>
        <View style={styles.arrow}>
          <AppIcon name="arrow-right" size={20} color={theme.colors.primary} />
        </View>
      </View>

      <View style={styles.illustration}>
        <AppIcon name="book-open" size={44} color={theme.colors.onPrimary} />
        <View style={styles.star}>
          <AppIcon name="star" size={16} color={theme.colors.star} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 170,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.xl,
    borderRadius: theme.radius.xl,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.92,
  },
  circle: {
    position: 'absolute',
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.overlayLight,
  },
  circleLarge: {
    width: 190,
    height: 190,
    top: -60,
    right: -50,
  },
  circleSmall: {
    width: 90,
    height: 90,
    bottom: -40,
    left: -30,
  },
  texts: {
    flex: 1,
    gap: theme.spacing.sm,
  },
  eyebrow: {
    ...theme.typography.small,
    fontWeight: theme.typography.subheading.fontWeight,
    letterSpacing: 1.5,
    color: theme.colors.lavender,
  },
  title: {
    ...theme.typography.heading,
    color: theme.colors.onPrimary,
  },
  arrow: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: theme.spacing.sm,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.onPrimary,
  },
  illustration: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.overlayLight,
  },
  star: {
    position: 'absolute',
    top: 14,
    right: 14,
  },
});