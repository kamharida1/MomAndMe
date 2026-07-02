import { Linking, Pressable, Text, View } from 'react-native';
import { useTheme } from '@/core/hooks/useTheme';
import { Card, BodyText, Button, TextField } from '@/shared/components/ui';
import type { PlanTier } from '@/features/subscription/data/subscription-data';
import { COMPARISON_ROWS } from '@/features/subscription/data/subscription-data';
import type { FamilyMember, PendingInvite } from '@/features/subscription/stores/family-store';

export function FeatureChecklist({ features }: { features: readonly string[] }) {
  const { colors } = useTheme();
  return (
    <View style={{ marginBottom: 20 }}>
      {features.map((feature) => (
        <View key={feature} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <Text style={{ color: colors.sage, fontSize: 16 }}>✓</Text>
          <BodyText>{feature}</BodyText>
        </View>
      ))}
    </View>
  );
}

export function PlanCard({
  title,
  price,
  subprice,
  bestValue,
  selected,
  onPress,
}: {
  title: string;
  price: string;
  subprice?: string;
  bestValue?: boolean;
  selected?: boolean;
  onPress: () => void;
}) {
  const { colors, typography, radii } = useTheme();
  return (
    <Pressable onPress={onPress}>
      <Card
        elevated
        style={{
          marginBottom: 12,
          borderWidth: selected ? 2 : 1,
          borderColor: selected ? colors.accent : colors.border,
        }}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View>
            <Text style={typography.bodySemibold}>{title}</Text>
            <Text style={[typography.h3, { marginVertical: 4 }]}>{price}</Text>
            {subprice ? <Text style={typography.caption}>{subprice}</Text> : null}
          </View>
          {bestValue ? (
            <View
              style={{
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: radii.sm,
                backgroundColor: colors.accent,
              }}
            >
              <Text style={[typography.tabLabel, { color: '#FFF' }]}>BEST VALUE</Text>
            </View>
          ) : null}
        </View>
      </Card>
    </Pressable>
  );
}

function cellValue(value: boolean | string): string {
  if (value === true) return '✓';
  if (value === false) return '—';
  return String(value);
}

export function FeatureRow({
  feature,
  free,
  premium,
  family,
}: {
  feature: string;
  free: boolean | string;
  premium: boolean | string;
  family: boolean | string;
}) {
  const { colors, typography } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderColor: colors.border,
      }}
    >
      <Text style={[typography.caption, { flex: 2 }]}>{feature}</Text>
      <Text style={[typography.caption, { flex: 1, textAlign: 'center' }]}>{cellValue(free)}</Text>
      <Text style={[typography.caption, { flex: 1, textAlign: 'center' }]}>{cellValue(premium)}</Text>
      <Text style={[typography.caption, { flex: 1, textAlign: 'center' }]}>{cellValue(family)}</Text>
    </View>
  );
}

export function ComparisonTable({ onSelectPlan }: { onSelectPlan: (tier: PlanTier) => void }) {
  const { colors, typography } = useTheme();
  return (
    <View style={{ marginBottom: 20 }}>
      <View
        style={{
          flexDirection: 'row',
          borderBottomWidth: 1,
          borderColor: colors.border,
          paddingBottom: 8,
          marginBottom: 8,
        }}
      >
        <Text style={[typography.caption, { flex: 2 }]}>Feature</Text>
        <Text style={[typography.caption, { flex: 1, textAlign: 'center' }]}>Free</Text>
        <Text style={[typography.caption, { flex: 1, textAlign: 'center' }]}>Premium</Text>
        <Text style={[typography.caption, { flex: 1, textAlign: 'center' }]}>Family</Text>
      </View>
      {COMPARISON_ROWS.map((row) => (
        <FeatureRow
          key={row.feature}
          feature={row.feature}
          free={row.free}
          premium={row.premium}
          family={row.family}
        />
      ))}
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
        <Button title="Premium" size="sm" variant="outline" onPress={() => onSelectPlan('premium')} />
        <Button title="Family" size="sm" onPress={() => onSelectPlan('family')} />
      </View>
    </View>
  );
}

export function MetaList({ items }: { items: readonly string[] }) {
  const { colors, typography } = useTheme();
  return (
    <View style={{ marginBottom: 16 }}>
      {items.map((item) => (
        <View key={item} style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
          <Text style={{ color: colors.sage }}>✓</Text>
          <Text style={typography.body}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

export function InviteForm({
  email,
  onChangeEmail,
  onSubmit,
  disabled,
  loading,
  helperText,
}: {
  email: string;
  onChangeEmail: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  loading?: boolean;
  helperText?: string;
}) {
  return (
    <View>
      <TextField
        label="Invite by email"
        placeholder="partner@email.com"
        value={email}
        onChangeText={onChangeEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        editable={!disabled}
        hint={helperText}
      />
      <View style={{ marginTop: 12 }}>
        <Button
          title={disabled ? 'Seat limit reached' : 'Send invite'}
          fullWidth
          disabled={disabled || !email.trim()}
          loading={loading}
          onPress={onSubmit}
        />
      </View>
    </View>
  );
}

export function PlanBadge({ tier }: { tier: PlanTier }) {
  const { colors, typography, radii } = useTheme();
  const labels: Record<PlanTier, string> = {
    free: 'Free plan',
    premium: 'Premium',
    family: 'Family plan',
  };
  const bg =
    tier === 'free' ? colors.surfaceMuted : tier === 'premium' ? colors.warningSurface : colors.sageLight;
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: radii.pill,
        backgroundColor: bg,
        marginBottom: 12,
      }}
    >
      <Text style={typography.label}>{labels[tier]}</Text>
    </View>
  );
}

export function LegalLinks() {
  const { typography, colors } = useTheme();
  const open = (label: string) => {
    void Linking.openURL('https://mamaandme.app/legal');
  };
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 16, marginTop: 12 }}>
      <Pressable onPress={() => open('terms')}>
        <Text style={[typography.caption, { color: colors.link }]}>Terms of Service</Text>
      </Pressable>
      <Pressable onPress={() => open('privacy')}>
        <Text style={[typography.caption, { color: colors.link }]}>Privacy Policy</Text>
      </Pressable>
    </View>
  );
}

export function MemberRow({
  member,
  onRemove,
}: {
  member: FamilyMember;
  onRemove?: () => void;
}) {
  const { colors, typography } = useTheme();
  return (
    <Card elevated style={{ marginBottom: 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View>
          <Text style={typography.bodySemibold}>{member.name}</Text>
          <Text style={typography.caption}>{member.email}</Text>
          <Text style={[typography.caption, { color: colors.textMuted, marginTop: 2 }]}>
            {member.role === 'owner' ? 'Account owner' : 'Caregiver'}
          </Text>
        </View>
        {onRemove ? (
          <Pressable onPress={onRemove} hitSlop={8}>
            <Text style={{ color: colors.error, fontSize: 12 }}>Remove</Text>
          </Pressable>
        ) : null}
      </View>
    </Card>
  );
}

export function PendingInviteRow({
  invite,
  onRevoke,
}: {
  invite: PendingInvite;
  onRevoke: () => void;
}) {
  const { typography, colors } = useTheme();
  return (
    <Card muted style={{ marginBottom: 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View>
          <Text style={typography.bodySemibold}>{invite.email}</Text>
          <Text style={[typography.caption, { color: colors.warning }]}>Invite pending</Text>
        </View>
        <Pressable onPress={onRevoke} hitSlop={8}>
          <Text style={{ color: colors.link, fontSize: 12 }}>Revoke</Text>
        </Pressable>
      </View>
    </Card>
  );
}
