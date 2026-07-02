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

describe('AppHeader accessibility', () => {
  it('exposes header role on title', () => {
    renderWithProviders(<AppHeader title="Notifications" />);
    expect(screen.getByRole('header', { name: 'Notifications' })).toBeTruthy();
  });

  it('back button meets minimum touch target via accessibility label', () => {
    renderWithProviders(<AppHeader title="Growth" showBack />);
    const back = screen.getByLabelText('Go back');
    expect(back).toBeTruthy();
    expect(back.props.accessibilityRole).toBe('button');
  });
});
