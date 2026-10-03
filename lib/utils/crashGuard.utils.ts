import AsyncStorage from '@react-native-async-storage/async-storage';

const LAST_JS_ERROR_KEY = 'last_js_error';

export interface StoredJsError {
  message: string;
  stack?: string;
  isFatal: boolean;
  source: 'global' | 'boundary';
  timestamp: string;
}

/**
 * Persist the last JS error so it can be read on the next launch.
 * Release builds have no red screen, and Apple crash logs don't include JS messages.
 */
export const saveLastJsError = async (
  error: unknown,
  isFatal: boolean,
  source: StoredJsError['source']
) => {
  try {
    const err = error instanceof Error ? error : new Error(String(error));
    const record: StoredJsError = {
      message: err.message,
      stack: err.stack?.slice(0, 4000),
      isFatal,
      source,
      timestamp: new Date().toISOString(),
    };
    await AsyncStorage.setItem(LAST_JS_ERROR_KEY, JSON.stringify(record));
  } catch {
    // Never let error logging itself throw
  }
};

export const getLastJsError = async (): Promise<StoredJsError | null> => {
  try {
    const raw = await AsyncStorage.getItem(LAST_JS_ERROR_KEY);
    return raw ? (JSON.parse(raw) as StoredJsError) : null;
  } catch {
    return null;
  }
};

/**
 * In release builds an uncaught JS error makes React Native call
 * RCTExceptionsManager.reportFatalException, which aborts the app (SIGABRT).
 * This handler records the error and keeps the app alive instead.
 * In development the default handler still runs so the red screen shows.
 */
export const installGlobalErrorHandler = () => {
  const defaultHandler = ErrorUtils.getGlobalHandler();

  ErrorUtils.setGlobalHandler((error, isFatal) => {
    console.error(`[crashGuard] ${isFatal ? 'Fatal' : 'Non-fatal'} JS error:`, error);
    saveLastJsError(error, !!isFatal, 'global');

    if (__DEV__) {
      defaultHandler(error, isFatal);
    }
  });
};
