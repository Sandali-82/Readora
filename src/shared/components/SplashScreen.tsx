import { useEffect, useRef } from 'react';
import {
  Animated,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AppLogo from '@/shared/components/AppLogo';
import SplashBackground from '@/shared/components/SplashBackground';
import { fontSizes, theme } from '@/theme';

// A generic serif font that exists on both platforms, so no font file has to be added.
const SERIF = Platform.select({ ios: 'Georgia', default: 'serif' });

const FADE_IN_MS = 800;

export default function SplashScreen() {
  const opacity = useRef(new Animated.Value(0)).current;
  const offset = useRef(new Animated.Value(14)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: FADE_IN_MS,
        useNativeDriver: true,
      }),
      Animated.timing(offset, {
        toValue: 0,
        duration: FADE_IN_MS,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, offset]);

  return (
    <View style={styles.container} accessibilityLabel="Readora is loading">
      <StatusBar barStyle="light-content" />
      <SplashBackground />

      <Animated.View
        style={[
          styles.content,
          { opacity, transform: [{ translateY: offset }] },
        ]}
      >
        <AppLogo size={96} color={theme.colors.brandDark} withCircle={false} />
        <Text style={styles.name}>Readora</Text>
        <Text style={styles.tagline}>Discover. Read. Remember.</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.splashTop,
  },
  content: {
    position: 'absolute',
    top: '20%',
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  name: {
    fontFamily: SERIF,
    fontSize: fontSizes.display,
    fontWeight: theme.typography.title.fontWeight,
    letterSpacing: 0.5,
    color: theme.colors.brandDark,
    marginTop: theme.spacing.md,
  },
  tagline: {
    fontFamily: SERIF,
    fontSize: fontSizes.md,
    fontStyle: 'italic',
    color: theme.colors.brandDark,
  },
});