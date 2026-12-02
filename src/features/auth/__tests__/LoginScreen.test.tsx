import { configureStore } from '@reduxjs/toolkit';
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import { Provider } from 'react-redux';
import * as authService from '@/features/auth/authService';
import authReducer from '@/features/auth/authSlice';
import LoginScreen from '@/features/auth/screens/LoginScreen';
import type { AuthStackScreenProps } from '@/navigation/types';

jest.mock('@/features/auth/authService');

const mockedLogin = jest.mocked(authService.login);

async function renderLogin(params?: { registered?: boolean }) {
  const store = configureStore({ reducer: { auth: authReducer } });
  const navigate = jest.fn();
  const navigation = {
    navigate,
  } as unknown as AuthStackScreenProps<'Login'>['navigation'];
  const route = {
    key: 'Login-1',
    name: 'Login',
    params,
  } as AuthStackScreenProps<'Login'>['route'];

  await render(
    <Provider store={store}>
      <LoginScreen navigation={navigation} route={route} />
    </Provider>,
  );
  return { store, navigate };
}

async function fillAndSubmit(username: string, password: string) {
  await fireEvent.changeText(
    screen.getByPlaceholderText('Username'),
    username,
  );
  await fireEvent.changeText(
    screen.getByPlaceholderText('Password'),
    password,
  );
  await fireEvent.press(screen.getByText('Log in'));
}

beforeEach(() => {
  mockedLogin.mockReset();
});

describe('LoginScreen', () => {
  it('shows validation messages and sends no request when the form is empty', async () => {
    await renderLogin();

    await fireEvent.press(screen.getByText('Log in'));

    expect(await screen.findByText('Username is required')).toBeOnTheScreen();
    expect(screen.getByText('Password is required')).toBeOnTheScreen();
    expect(mockedLogin).not.toHaveBeenCalled();
  });

  it('signs the user in with valid credentials', async () => {
    mockedLogin.mockResolvedValue({
      accessToken: 'token-1',
      firstName: 'Emily',
    } as authService.LoginResponse);
    const { store } = await renderLogin();

    await fillAndSubmit('emilys', 'emilyspass');

    await waitFor(() =>
      expect(store.getState().auth.isAuthenticated).toBe(true),
    );
    expect(mockedLogin).toHaveBeenCalledWith('emilys', 'emilyspass');
    expect(store.getState().auth.userName).toBe('Emily');
  });

  it('shows the message from the server when the login fails', async () => {
    mockedLogin.mockRejectedValue(new Error('Invalid credentials'));
    const { store } = await renderLogin();

    await fillAndSubmit('emilys', 'wrong-password');

    expect(await screen.findByText('Invalid credentials')).toBeOnTheScreen();
    expect(store.getState().auth.isAuthenticated).toBe(false);
  });

  it('opens the register screen from the create account button', async () => {
    const { navigate } = await renderLogin();

    await fireEvent.press(screen.getByText('Create account'));

    expect(navigate).toHaveBeenCalledWith('Register');
  });

  it('shows a notice after a registration', async () => {
    await renderLogin({ registered: true });

    expect(
      screen.getByText(/Account created \(simulated\)/),
    ).toBeOnTheScreen();
  });

  it('shows no notice when the user did not just register', async () => {
    await renderLogin();

    expect(screen.queryByText(/Account created \(simulated\)/)).toBeNull();
  });
});