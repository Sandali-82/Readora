import { fireEvent, render, screen } from '@testing-library/react-native';
import TextField from '@/shared/components/TextField';

describe('TextField', () => {
  it('shows the error message under the field', async () => {
    await render(
      <TextField
        icon="user"
        placeholder="Username"
        error="Username is required"
      />,
    );

    expect(screen.getByText('Username is required')).toBeOnTheScreen();
  });

  it('shows no error message when there is no error', async () => {
    await render(<TextField icon="user" placeholder="Username" />);

    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('passes the typed text to onChangeText', async () => {
    const onChangeText = jest.fn();
    await render(
      <TextField
        icon="user"
        placeholder="Username"
        onChangeText={onChangeText}
      />,
    );

    await fireEvent.changeText(
      screen.getByPlaceholderText('Username'),
      'emilys',
    );

    expect(onChangeText).toHaveBeenCalledWith('emilys');
  });

  it('hides a password at first and lets the user show and hide it', async () => {
    await render(
      <TextField icon="lock" placeholder="Password" secureTextEntry />,
    );

    expect(screen.getByPlaceholderText('Password').props.secureTextEntry).toBe(
      true,
    );

    await fireEvent.press(screen.getByLabelText('Show password'));
    expect(screen.getByPlaceholderText('Password').props.secureTextEntry).toBe(
      false,
    );

    await fireEvent.press(screen.getByLabelText('Hide password'));
    expect(screen.getByPlaceholderText('Password').props.secureTextEntry).toBe(
      true,
    );
  });

  it('has no show password button on a normal field', async () => {
    await render(<TextField icon="user" placeholder="Username" />);

    expect(screen.queryByLabelText('Show password')).toBeNull();
  });
});