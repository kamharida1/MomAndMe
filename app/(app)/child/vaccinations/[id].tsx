import { useState } from 'react';
import { Alert, ScrollView, Share, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  Card,
  ErrorState,
  TextField,
} from '@/shared/components/ui';
import { DateField } from '@/shared/components/ui/form';
import { useVaccineStore } from '@/features/vaccinations/stores/vaccine-store';
import { StatusBadge } from '@/features/tracking/components/tracking-components';
import { format } from 'date-fns';

export default function VaccineDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { records, markAdministered, reschedule, update, remove } = useVaccineStore();
  const record = records.find((r) => r.id === id);
  const [provider, setProvider] = useState(record?.provider ?? '');
  const [lot, setLot] = useState(record?.lot ?? '');
  const [notes, setNotes] = useState(record?.notes ?? '');
  const [adminDate, setAdminDate] = useState(
    record?.administeredDate ?? format(new Date(), 'yyyy-MM-dd')
  );
  const [scheduledDate, setScheduledDate] = useState(record?.scheduledDate ?? '');

  if (!record) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Vaccine" showBack />
        <ErrorState title="Not found" message="This vaccine record could not be loaded." />
      </AnimatedScreen>
    );
  }

  const save = () => {
    if (record.status !== 'completed') {
      const admin = new Date(adminDate);
      const scheduled = new Date(record.scheduledDate);
      if (admin < scheduled) {
        Alert.alert(
          'Date warning',
          'Administered date is before the scheduled date. Save anyway?',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Save', onPress: () => performSave() },
          ]
        );
        return;
      }
    }
    performSave();
  };

  const performSave = () => {
    update(record.id, { provider, lot, notes });
    if (scheduledDate && scheduledDate !== record.scheduledDate) {
      reschedule(record.id, scheduledDate);
    }
    if (record.status !== 'completed') {
      markAdministered(record.id, adminDate, provider);
    }
    router.back();
  };

  const handleDelete = () => {
    Alert.alert('Delete record', 'Remove this vaccine from the schedule?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          remove(record.id);
          router.back();
        },
      },
    ]);
  };

  const exportRecord = () => {
    void Share.share({
      message: `${record.name} (${record.dose}) — scheduled ${format(new Date(record.scheduledDate), 'MMM d, yyyy')}${
        record.administeredDate
          ? `, administered ${format(new Date(record.administeredDate), 'MMM d, yyyy')}`
          : ''
      }`,
    });
  };

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title={record.name} showBack subtitle={record.dose} />
      <ScrollView>
        <AnimatedScreenBody className="pt-4 pb-8">
          <View style={{ marginBottom: 16 }}>
            <StatusBadge status={record.status} />
          </View>

          <Card muted style={{ marginBottom: 16 }}>
            <BodyText muted>Scheduled</BodyText>
            <BodyText semibold>
              {format(new Date(record.scheduledDate), 'MMM d, yyyy')}
            </BodyText>
            {record.administeredDate ? (
              <>
                <BodyText muted style={{ marginTop: 12 }}>
                  Administered
                </BodyText>
                <BodyText semibold>
                  {format(new Date(record.administeredDate), 'MMM d, yyyy')}
                </BodyText>
              </>
            ) : null}
          </Card>

          {record.status !== 'completed' ? (
            <>
              <DateField label="Reschedule to" value={scheduledDate} onChangeText={setScheduledDate} />
              <DateField label="Administered date" value={adminDate} onChangeText={setAdminDate} />
            </>
          ) : null}

          <View className="gap-4 mt-4">
            <TextField label="Provider" value={provider} onChangeText={setProvider} />
            <TextField label="Lot number" value={lot} onChangeText={setLot} />
            <TextField label="Notes" value={notes} onChangeText={setNotes} multiline />
          </View>

          <Card muted style={{ marginTop: 16, alignItems: 'center', padding: 20 }}>
            <BodyText muted>📷 Vaccine card photo</BodyText>
            <BodyText muted style={{ fontSize: 12, marginTop: 4 }}>
              Photo upload coming soon
            </BodyText>
          </Card>

          <View className="mt-6 gap-3">
            <Button
              title={record.status === 'completed' ? 'Save changes' : 'Mark administered'}
              fullWidth
              onPress={save}
            />
            <Button title="Export / share" variant="outline" fullWidth onPress={exportRecord} />
            <Button title="Delete record" variant="ghost" fullWidth onPress={handleDelete} />
          </View>
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
