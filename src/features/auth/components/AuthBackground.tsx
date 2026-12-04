import { StyleSheet, View } from 'react-native';
import { theme } from '@/theme';

// Two soft circles behind the auth screens, like the circles in my Figma design.
// They are drawn first, so the form is shown above them.
export default function AuthBackground() {
  return (
    <>
      <View pointerEvents="none" style={[styles.circle, styles.circleTop]} />
      <View pointerEvents="none" style={[styles.circle, styles.circleBottom]} />
    </>
  );
}

const styles = StyleSheet.create({
  circle: {
    position: 'absolute',
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.lavender,
  },
  circleTop: {
    top: -100,
    right: -90,
    width: 280,
    height: 280,
    opacity: 0.75,
  },
  circleBottom: {
    bottom: -120,
    left: -110,
    width: 260,
    height: 260,
    opacity: 0.4,
  },
});