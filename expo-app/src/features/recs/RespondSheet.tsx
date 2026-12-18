import { useRecMutations } from '@/data/hooks';
import type { RecItem } from '@/domain/types';
import { Button, Field, Sheet, space, useToast } from '@/ui';
import { useState } from 'react';
import { View } from 'react-native';

export type RespondKind = 'added' | 'seen' | 'declined';
const TITLES: Record<RespondKind, string> = {
  added: 'Add to my watchlist',
  seen: 'Already seen it',
  declined: 'Not for me',
};
const DONE: Record<RespondKind, string> = {
  added: 'Added to your watchlist',
  seen: 'Marked as seen',
  declined: 'Declined',
};

function Form({ rec, kind, onClose }: { rec: RecItem; kind: RespondKind; onClose: () => void }) {
  const { respond } = useRecMutations();
  const toast = useToast();
  const [reply, setReply] = useState('');
  const submit = () => {
    respond.mutate(
      { id: rec.id, status: kind, reply: reply.trim() || undefined },
      {
        onSuccess: () => {
          onClose();
          toast.show({ message: DONE[kind] });
        },
        onError: () => toast.show({ message: 'Couldn’t save. Try again.' }),
      },
    );
  };
  return (
    <>
      <Field
        label={`A short reply to ${rec.from.name} (optional)`}
        placeholder="Thanks, I’ll watch it this weekend"
        value={reply}
        onChangeText={setReply}
        maxLength={140}
      />
      <View style={{ marginTop: space.s16 }}>
        <Button label="Confirm" fullWidth onPress={submit} />
      </View>
    </>
  );
}

export function RespondSheet({
  rec,
  kind,
  onClose,
}: {
  rec: RecItem | null;
  kind: RespondKind | null;
  onClose: () => void;
}) {
  if (!rec || !kind) return null;
  return (
    <Sheet visible onClose={onClose} title={TITLES[kind]}>
      <Form key={`${rec.id}-${kind}`} rec={rec} kind={kind} onClose={onClose} />
    </Sheet>
  );
}
