import { fireEvent, render, screen } from '@testing-library/react-native';
import FavouriteButton from '@/shared/components/FavouriteButton';

describe('FavouriteButton', () => {
  it('offers to add the book when it is not a favourite', async () => {
    await render(<FavouriteButton isFavourite={false} onPress={jest.fn()} />);

    expect(screen.getByLabelText('Add to favourites')).toBeOnTheScreen();
    expect(screen.queryByLabelText('Remove from favourites')).toBeNull();
  });

  it('offers to remove the book and is selected when it is a favourite', async () => {
    await render(<FavouriteButton isFavourite onPress={jest.fn()} />);

    const button = screen.getByLabelText('Remove from favourites');
    expect(button).toBeOnTheScreen();
    expect(button).toBeSelected();
  });

  it('calls onPress when it is pressed', async () => {
    const onPress = jest.fn();
    await render(<FavouriteButton isFavourite={false} onPress={onPress} />);

    await fireEvent.press(screen.getByLabelText('Add to favourites'));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});