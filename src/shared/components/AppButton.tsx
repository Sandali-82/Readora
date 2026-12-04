import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import AppIcon from '@/shared/components/AppIcon';
import type { IconName } from '@/shared/components/AppIcon';
import { theme } from '@/theme';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline';
  loading?: boolean;
  disabled?: boolean;
  rightIcon?: IconName;
};

export default function AppButton({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  rightIcon,
}: Props) {
  const isPrimary = variant === 'primary';
  const isDisabled = disabled || loading;
  const contentColor = isPrimary
    ? theme.colors.onPrimary
    : theme.colors.primary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isPrimary ? styles.primary : styles.outline,
        isDisabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={contentColor} />
      ) : (
        <>
          <Text
            style={[
              styles.text,
              isPrimary ? styles.primaryText : styles.outlineText,
            ]}
          >
            {title}
          </Text>
          {rightIcon ? (
            <AppIcon name={rightIcon} size={18} color={contentColor} />
          ) : null}
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: theme.touchTarget,
    minWidth: 200,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.xl,
    borderRadius: theme.radius.pill,
  },
  primary: {
    backgroundColor: theme.colors.primary,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: theme.colors.primary,
  },
  disabled: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.85,
  },
  text: {
    ...theme.typography.button,
  },
  primaryText: {
    color: theme.colors.onPrimary,
  },
  outlineText: {
    color: theme.colors.primary,
  },
});