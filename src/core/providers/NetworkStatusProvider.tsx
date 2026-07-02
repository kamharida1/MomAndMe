import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import NetInfo from '@react-native-community/netinfo';

interface NetworkStatusValue {
  isOnline: boolean;
  isOffline: boolean;
}

const NetworkStatusContext = createContext<NetworkStatusValue>({
  isOnline: true,
  isOffline: false,
});

function resolveOnline(
  connected: boolean | null,
  reachable: boolean | null
): boolean {
  return connected === true && reachable !== false;
}

export function NetworkStatusProvider({ children }: { children: ReactNode }) {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsOnline(resolveOnline(state.isConnected, state.isInternetReachable));
    });
    return unsubscribe;
  }, []);

  return (
    <NetworkStatusContext.Provider value={{ isOnline, isOffline: !isOnline }}>
      {children}
    </NetworkStatusContext.Provider>
  );
}

export function useNetworkStatus(): NetworkStatusValue {
  return useContext(NetworkStatusContext);
}

export async function getIsOnline(): Promise<boolean> {
  const state = await NetInfo.fetch();
  return resolveOnline(state.isConnected, state.isInternetReachable);
}
