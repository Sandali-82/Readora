import { render, screen } from '@testing-library/react-native';
import SplashScreen from '@/shared/components/SplashScreen';

jest.useFakeTimers();

describe('SplashScreen', () => {
  it('shows the app name and the tagline', async () => {
    await render(<SplashScreen />);

    expect(screen.getByText('Readora')).toBeOnTheScreen();
    expect(screen.getByText('Discover. Read. Remember.')).toBeOnTheScreen();
  });
});