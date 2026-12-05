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
import RegisterScreen from '@/features/auth/screens/RegisterScreen';
import type { AuthStackScreenProps } from '@/navigation/types';

jest.mock('@/features/auth/authService');

const mockedRegister = jest.mocked(authService.registerUser);

async function renderRegister() {
  const store = configureStore({ reducer: { auth: authReducer } });
  const navigate = jest.fn();
  const goBack = jest.fn();
  const navigation = {
    navigate,
    goBack,
  } as unknown as AuthStackScreenProps<'Register'>['navigation'];
  const route = {
    key: 'Register-1',
    name: 'Register',
  } as AuthStackScreenProps<'Register'>['route'];

  await render(
    <Provider store={store}>
      <RegisterScreen navigation={navigation} route={route} />
    </Provider>,
  );
  return { navigate, goBack };
}

type FormValues = {
  firstName: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
};

const validValues: FormValues = {
  firstName: 'Nimal',
  username: 'nimal01',
  email: 'user@example.com',
  password: 'readora123',
  confirmPassword: 'readora123',
};

async function fillForm(values: FormValues) {
  await fireEvent.changeText(
    screen.getByPlaceholderText('First name'),
    values.firstName,
  );
  await fireEvent.changeText(
    screen.getByPlaceholderText('Username'),
    values.username,
  );
  await fireEvent.changeText(
    screen.getByPlaceholderText('Email address'),
    values.email,
  );
  await fireEvent.changeText(
    screen.getByPlaceholderText('Password'),
    values.password,
  );
  await fireEvent.changeText(
    screen.getByPlaceholderText('Confirm password'),
    values.confirmPassword,
  );
}

async function submit() {
  await fireEvent.press(
    screen.getByRole('button', { name: 'Create account' }),
  );
}

beforeEach(() => {
  mockedRegister.mockReset();
});

describe('RegisterScreen', () => {
  it('shows validation messages and sends no request when the form is empty', async () => {
    await renderRegister();

    await submit();

    expect(
      await screen.findByText('First name must be at least 2 characters'),
    ).toBeOnTheScreen();
    expect(screen.getByText('Email is required')).toBeOnTheScreen();
    expect(screen.getByText('Please confirm your password')).toBeOnTheScreen();
    expect(mockedRegister).not.toHaveBeenCalled();
  });

  it('shows a message when the two passwords are different', async () => {
    await renderRegister();

    await fillForm({ ...validValues, confirmPassword: 'different123' });
    await submit();

    expect(await screen.findByText('Passwords do not match')).toBeOnTheScreen();
    expect(mockedRegister).not.toHaveBeenCalled();
  });

  it('shows a message for a password without a number', async () => {
    await renderRegister();

    await fillForm({
      ...validValues,
      password: 'readoraapp',
      confirmPassword: 'readoraapp',
    });
    await submit();

    expect(
      await screen.findByText('Password must contain a number'),
    ).toBeOnTheScreen();
  });

  it('sends the registration and goes to the login screen with a notice flag', async () => {
    mockedRegister.mockResolvedValue({ id: 209 });
    const { navigate } = await renderRegister();

    await fillForm(validValues);
    await submit();

    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith('Login', { registered: true }),
    );
    expect(mockedRegister).toHaveBeenCalledWith(
      expect.objectContaining({
        firstName: 'Nimal',
        username: 'nimal01',
        email: 'user@example.com',
      }),
    );
  });

  it('shows the error and stays on the screen when the request fails', async () => {
    mockedRegister.mockRejectedValue(
      new Error('Network error. Check your connection and try again.'),
    );
    const { navigate } = await renderRegister();

    await fillForm(validValues);
    await submit();

    expect(
      await screen.findByText(
        'Network error. Check your connection and try again.',
      ),
    ).toBeOnTheScreen();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('goes back to the login screen with the back button', async () => {
    const { goBack } = await renderRegister();

    await fireEvent.press(screen.getByText('Back to login'));

    expect(goBack).toHaveBeenCalledTimes(1);
  });
});