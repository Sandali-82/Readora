import { createMMKV } from 'react-native-mmkv';

// One MMKV instance for the whole app. It is NOT used for the auth token (that stays in the keychain).
export const storage = createMMKV();