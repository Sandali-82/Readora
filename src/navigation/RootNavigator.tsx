import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import {
  selectIsAuthenticated,
  selectIsRestoring,
} from '@/features/auth/authSlice';
import { restoreSession } from '@/features/auth/authThunks';
import AuthStack from '@/navigation/AuthStack';
import MainTabs from '@/navigation/MainTabs';
import SplashScreen from '@/shared/components/SplashScreen';

// The splash screen stays at least this long, so it does not flash by when the session check is fast.
const SPLASH_MIN_MS = 1500;

export default function RootNavigator() {
  const dispatch = useAppDispatch();
  const isRestoring = useAppSelector(selectIsRestoring);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const [minTimePassed, setMinTimePassed] = useState(false);

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  useEffect(() => {
    const timer = setTimeout(() => setMinTimePassed(true), SPLASH_MIN_MS);
    return () => clearTimeout(timer);
  }, []);

  if (isRestoring || !minTimePassed) {
    return <SplashScreen />;
  }

  return isAuthenticated ? <MainTabs /> : <AuthStack />;
}