import type { ReactElement, ReactNode } from 'react';
import { render, type RenderOptions } from '@testing-library/react-native';
import { NetworkStatusProvider } from '@/core/providers/NetworkStatusProvider';

function TestProviders({ children }: { children: ReactNode }) {
  return <NetworkStatusProvider>{children}</NetworkStatusProvider>;
}

export function renderWithProviders(ui: ReactElement, options?: Omit<RenderOptions, 'wrapper'>) {
  return render(ui, { wrapper: TestProviders, ...options });
}

export * from '@testing-library/react-native';
