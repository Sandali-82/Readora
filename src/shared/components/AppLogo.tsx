import { StyleSheet, View } from 'react-native';
import AppIcon from '@/shared/components/AppIcon';
import { theme } from '@/theme';

type Props = {
  size?: number;
  color?: string;
  // With the circle the logo sits in a soft circle. Without it only the book and the star are drawn.
  withCircle?: boolean;
};

// The Readora logo: an open book with a small star. It scales with `size`.
export default function AppLogo({
  size = 112,
  color = theme.colors.primary,
  withCircle = true,
}: Props) {
  const starSize = Math.round(size * (withCircle ? 0.16 : 0.22));
  const starPosition = withCircle
    ? { top: Math.round(size * 0.14), right: Math.round(size * 0.14) }
    : { top: 0, left: Math.round((size - starSize) / 2) };

  return (
    <View
      style={[
        styles.base,
        { width: size, height: size },
        withCircle && {
          borderRadius: size / 2,
          backgroundColor: theme.colors.lavender,
        },
      ]}
    >
      <AppIcon name="book-open" size={Math.round(size * 0.55)} color={color} />
      <View style={[styles.star, starPosition]}>
        <AppIcon
          name="star"
          size={starSize}
          color={withCircle ? theme.colors.secondary : color}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  star: {
    position: 'absolute',
  },
});