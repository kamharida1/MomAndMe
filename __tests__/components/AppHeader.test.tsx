import React from 'react';
import { AppHeader } from '@/shared/components/ui/AppHeader';
import { renderWithProviders, screen } from '../test-utils/render';

jest.mock('@/core/hooks/useTheme', () => ({
  useTheme: () => ({
    colors: {
      header: '#131921',
      textInverse: '#FFFFFF',
      headerSubtitle: '#CCCCCC',
      link: '#007185',
      text: '#0F1111',
    },
    typography: {
      h1: { fontSize: 28 },
      h3: { fontSize: 20 },
      caption: { fontSize: 12 },
      link: { fontSize: 15 },
    },
  }),
}));

describe('AppHeader', () => {
  it('renders title and subtitle', () => {
    renderWithProviders(<AppHeader title="Settings" subtitle="Manage your account" />);
    expect(screen.getByText('Settings')).toBeTruthy();
    expect(screen.getByText('Manage your account')).toBeTruthy();
  });

  it('renders back control with accessibility label', () => {
    renderWithProviders(<AppHeader title="Child" showBack />);
    expect(screen.getByLabelText('Go back')).toBeTruthy();
  });
});
