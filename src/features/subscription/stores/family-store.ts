import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { runMockSeed } from '@/core/config/mock-data';

export interface FamilyMember {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'caregiver';
  joinedAt: string;
}

export interface PendingInvite {
  id: string;
  email: string;
  sentAt: string;
}

const MAX_SEATS = 2;

interface FamilyStore {
  members: FamilyMember[];
  pendingInvites: PendingInvite[];
  seedIfEmpty: (ownerEmail: string, ownerName: string) => void;
  sendInvite: (email: string) => string | null;
  revokeInvite: (id: string) => void;
  removeMember: (id: string) => void;
  seatCount: () => number;
  canInvite: () => boolean;
}

export const useFamilyStore = create<FamilyStore>()(
  persist(
    (set, get) => ({
      members: [],
      pendingInvites: [],
      seedIfEmpty: (ownerEmail, ownerName) => {
        if (get().members.length > 0) return;
        set({
          members: [
            {
              id: 'fm-owner',
              name: ownerName,
              email: ownerEmail,
              role: 'owner',
              joinedAt: new Date().toISOString(),
            },
          ],
          pendingInvites: [],
        });
        runMockSeed(() => {
          if (get().pendingInvites.length > 0) return;
          set({
            pendingInvites: [
              {
                id: 'inv-1',
                email: 'partner@example.com',
                sentAt: new Date(Date.now() - 86400000).toISOString(),
              },
            ],
          });
        });
      },
      sendInvite: (email) => {
        const trimmed = email.trim().toLowerCase();
        if (!trimmed.includes('@')) return 'Enter a valid email address.';
        if (!get().canInvite()) return 'Seat limit reached — remove a member first.';
        if (get().pendingInvites.some((i) => i.email === trimmed)) {
          return 'An invite is already pending for this email.';
        }
        set({
          pendingInvites: [
            ...get().pendingInvites,
            { id: `inv-${Date.now()}`, email: trimmed, sentAt: new Date().toISOString() },
          ],
        });
        return null;
      },
      revokeInvite: (id) =>
        set({ pendingInvites: get().pendingInvites.filter((i) => i.id !== id) }),
      removeMember: (id) => {
        const member = get().members.find((m) => m.id === id);
        if (!member || member.role === 'owner') return;
        set({ members: get().members.filter((m) => m.id !== id) });
      },
      seatCount: () => get().members.length + get().pendingInvites.length,
      canInvite: () => get().seatCount() < MAX_SEATS,
    }),
    { name: 'mama-me-family', storage: createJSONStorage(() => AsyncStorage) }
  )
);

export const MAX_FAMILY_SEATS = MAX_SEATS;
