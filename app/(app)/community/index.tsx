import { Redirect } from 'expo-router';

/** Community feed lives on the tab; this catches deep links to the stack root. */
export default function CommunityIndexRedirect() {
  return <Redirect href="/(app)/(tabs)/community" />;
}
