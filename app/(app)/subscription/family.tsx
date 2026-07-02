import { useEffect, useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  Heading,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { useAuthStore } from '@/core/stores';
import { usePremiumGate } from '@/features/subscription/api/subscription-api';
import {
  InviteForm,
  MemberRow,
  PendingInviteRow,
} from '@/features/subscription/components/subscription-components';
import { MAX_FAMILY_SEATS, useFamilyStore } from '@/features/subscription/stores/family-store';

export default function FamilySharingScreen() {
  const { colors } = useTheme();
  const { isPremium, tier } = usePremiumGate();
  const profile = useAuthStore((s) => s.profile);
  const user = useAuthStore((s) => s.user);
  const { members, pendingInvites, seedIfEmpty, sendInvite, revokeInvite, removeMember, canInvite, seatCount } =
    useFamilyStore();
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);

  const isFamily = tier === 'family';
  const canSendInvites = isPremium && isFamily;

  useEffect(() => {
    const ownerEmail = profile?.email ?? user?.email ?? 'you@example.com';
    const ownerName = profile?.full_name ?? 'You';
    seedIfEmpty(ownerEmail, ownerName);
  }, [profile?.email, profile?.full_name, seedIfEmpty, user?.email]);

  const handleSend = () => {
    if (!canSendInvites) {
      router.push('/(app)/paywall' as never);
      return;
    }
    setSending(true);
    const err = sendInvite(email);
    setSending(false);
    if (err) {
      Alert.alert('Invite failed', err);
      return;
    }
    setEmail('');
    Alert.alert('Invite sent', 'Your co-parent will receive an email to join.');
  };

  const seatsUsed = seatCount();
  const atLimit = !canInvite();

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Family sharing" showBack />
      <ScrollView style={{ backgroundColor: colors.background }} keyboardShouldPersistTaps="handled">
        <AnimatedScreenBody>
        {!isPremium ? (
          <>
            <Heading className="text-xl mb-2">Premium required</Heading>
            <BodyText muted className="mb-6">
              Family sharing is available on the Family plan.
            </BodyText>
            <Button title="View plans" fullWidth onPress={() => router.push('/(app)/paywall' as never)} />
          </>
        ) : (
          <>
            {isFamily ? null : (
              <View
                style={{
                  backgroundColor: colors.warningSurface,
                  padding: 14,
                  borderRadius: 8,
                  marginBottom: 16,
                }}
              >
                <BodyText semibold>Upgrade to Family to send invites</BodyText>
                <BodyText muted style={{ marginTop: 4, marginBottom: 12 }}>
                  Preview your household below. Invites unlock with the Family annual plan.
                </BodyText>
                <Button title="Upgrade to Family" size="sm" onPress={() => router.push('/(app)/paywall' as never)} />
              </View>
            )}

            <Heading className="text-xl mb-2">Invite your partner</Heading>
            <BodyText muted className="mb-6">
              {seatsUsed} of {MAX_FAMILY_SEATS} seats used. Share tracking with a co-parent or caregiver.
            </BodyText>

            {members.length === 1 && pendingInvites.length === 0 ? (
              <BodyText muted className="mb-4 text-center">
                Invite your partner or another caregiver to stay in sync.
              </BodyText>
            ) : null}

            <InviteForm
              email={email}
              onChangeEmail={setEmail}
              onSubmit={handleSend}
              disabled={!canSendInvites || atLimit}
              loading={sending}
              helperText={!canSendInvites ? 'Upgrade to Family to send invites' : undefined}
            />

            {pendingInvites.length > 0 ? (
              <>
                <BodyText semibold className="mb-3 mt-4">Pending invites</BodyText>
                {pendingInvites.map((inv) => (
                  <PendingInviteRow key={inv.id} invite={inv} onRevoke={() => revokeInvite(inv.id)} />
                ))}
              </>
            ) : null}

            <BodyText semibold className="mb-3 mt-4">Members</BodyText>
            {members.map((m) => (
              <MemberRow
                key={m.id}
                member={m}
                onRemove={isFamily && m.role === 'caregiver' ? () => removeMember(m.id) : undefined}
              />
            ))}
          </>
        )}
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
