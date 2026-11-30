import { Pressable, StyleSheet } from 'react-native';
import AppIcon from '@/shared/components/AppIcon';
import { theme } from '@/theme';

const SIZE = 48;
const COMPACT_SIZE = 32;
// The compact button is small to look good on a cover, and hitSlop grows its touch area to 48dp.
const COMPACT_HIT_SLOP = (SIZE - COMPACT_SIZE) / 2;

type Props = {
  isFavourite: boolean;
  onPress: () => void;
  compact?: boolean;
};

export default function FavouriteButton({
  isFavourite,
  onPress,
  compact = false,
}: Props) {
  const size = compact ? COMPACT_SIZE : SIZE;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        isFavourite ? 'Remove from favourites' : 'Add to favourites'
      }
      accessibilityState={{ selected: isFavourite }}
      hitSlop={compact ? COMPACT_HIT_SLOP : 0}
      onPress={onPress}
      style={[
        styles.button,
        { width: size, height: size },
        isFavourite && styles.buttonSelected,
      ]}
    >
      <AppIcon
        name="heart"
        size={compact ? 16 : 22}
        color={isFavourite ? theme.colors.onPrimary : theme.colors.primary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
  },
  buttonSelected: {
    backgroundColor: theme.colors.primary,
  },
});