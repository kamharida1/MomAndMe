import * as Linking from 'expo-linking';

const AUTH_SCHEME = 'mamaandme';

export function getAuthRedirectUrl(path: string): string {
  return Linking.createURL(path, { scheme: AUTH_SCHEME });
}

export async function parseAuthTokensFromUrl(url: string) {
  const hashIndex = url.indexOf('#');
  const queryPart = hashIndex >= 0 ? url.slice(hashIndex + 1) : url.split('?')[1] ?? '';
  const params = new URLSearchParams(queryPart);

  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');
  const type = params.get('type');

  if (!accessToken || !refreshToken) {
    return null;
  }

  return { accessToken, refreshToken, type };
}

export async function openMailApp() {
  try {
    const canOpen = await Linking.canOpenURL('message://');
    if (canOpen) {
      await Linking.openURL('message://');
      return;
    }
  } catch {
    // fall through to mailto
  }
  await Linking.openURL('mailto:');
}
