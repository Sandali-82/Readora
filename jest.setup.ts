// Global Jest setup. Add shared mocks here when native libraries are added.
jest.mock('react-native-safe-area-context', () =>
  require('react-native-safe-area-context/jest/mock').default,
);

jest.mock('react-native-keychain', () => ({
  setGenericPassword: jest.fn().mockResolvedValue(true),
  getGenericPassword: jest.fn().mockResolvedValue(false),
  resetGenericPassword: jest.fn().mockResolvedValue(true),
}));

// The Feather package loads a font file that Jest cannot parse, so icons are replaced with a plain Text component.
jest.mock('@react-native-vector-icons/feather', () => {
  const { Text } = require('react-native');
  return { __esModule: true, default: Text };
});

// MMKV is a native module, so Jest uses a simple in-memory version with the same methods the app calls.
jest.mock('react-native-mmkv', () => {
  const values = new Map<string, string>();
  return {
    createMMKV: () => ({
      getString: (key: string) => values.get(key),
      set: (key: string, value: string) => {
        values.set(key, value);
      },
      remove: (key: string) => values.delete(key),
      clearAll: () => values.clear(),
    }),
  };
});

// react-native-svg is a native module, so Jest uses plain View components with the same names.
jest.mock('react-native-svg', () => {
  const React = require('react');
  const { View } = require('react-native');
  const names = [
    'Svg',
    'Defs',
    'LinearGradient',
    'RadialGradient',
    'Stop',
    'Rect',
    'Path',
    'Ellipse',
    'G',
  ];
  const mock: Record<string, unknown> = { __esModule: true };
  names.forEach(name => {
    const Shape = (props: { children?: unknown }) =>
      React.createElement(View, props, props.children);
    Shape.displayName = name;
    mock[name] = Shape;
  });
  mock.default = mock.Svg;
  return mock;
});