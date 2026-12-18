import { useListMutations, useLists } from '@/data/hooks';
import type { Visibility } from '@/domain/types';
import {
  AppText,
  Button,
  Field,
  SegmentedControl,
  Sheet,
  SheetOption,
  colors,
  space,
  useToast,
} from '@/ui';
import { useState } from 'react';
import { View } from 'react-native';

function CreateForm({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated?: (id: string) => void;
}) {
  const { create } = useListMutations();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [visibility, setVisibility] = useState<Visibility>('private');
  const submit = () =>
    create.mutate(
      { name: name.trim(), description: description.trim(), visibility },
      {
        onSuccess: (l) => {
          onClose();
          onCreated?.(l.id);
        },
      },
    );
  return (
    <View style={{ gap: space.s12 }}>
      <Field
        label="Name"
        placeholder="Rainy Sunday films"
        value={name}
        onChangeText={setName}
        maxLength={60}
      />
      <Field
        label="Description (optional)"
        value={description}
        onChangeText={setDescription}
        maxLength={140}
      />
      <SegmentedControl
        value={visibility}
        onChange={setVisibility}
        options={[
          { value: 'private', label: 'Private' },
          { value: 'friends', label: 'Friends' },
        ]}
      />
      <Button
        label={create.isPending ? 'Creating…' : 'Create list'}
        fullWidth
        disabled={!name.trim() || create.isPending}
        onPress={submit}
      />
    </View>
  );
}

export function CreateListSheet({
  visible,
  onClose,
  onCreated,
}: {
  visible: boolean;
  onClose: () => void;
  onCreated?: (id: string) => void;
}) {
  return (
    <Sheet visible={visible} onClose={onClose} title="New list">
      {visible ? <CreateForm onClose={onClose} onCreated={onCreated} /> : null}
    </Sheet>
  );
}

export function AddToListSheet({
  mediaId,
  visible,
  onClose,
}: {
  mediaId: string;
  visible: boolean;
  onClose: () => void;
}) {
  const { data: lists } = useLists();
  const { setItems } = useListMutations();
  const toast = useToast();
  const add = (id: string, current: { mediaId: string; note: string }[]) => {
    if (current.some((i) => i.mediaId === mediaId)) {
      onClose();
      toast.show({ message: 'Already in that list' });
      return;
    }
    setItems.mutate(
      {
        id,
        items: [
          ...current.map(({ mediaId: m, note }) => ({ mediaId: m, note })),
          { mediaId, note: '' },
        ],
      },
      {
        onSuccess: () => {
          onClose();
          toast.show({ message: 'Added to list' });
        },
      },
    );
  };
  return (
    <Sheet visible={visible} onClose={onClose} title="Add to a list">
      {lists?.length ? (
        lists.map((l) => (
          <SheetOption
            key={l.id}
            title={l.name}
            subtitle={`${l.items.length} titles`}
            selected={l.items.some((i) => i.mediaId === mediaId)}
            onPress={() => add(l.id, l.items)}
          />
        ))
      ) : (
        <AppText color={colors.muted}>
          You have no lists yet. Create one from the Library tab.
        </AppText>
      )}
    </Sheet>
  );
}
