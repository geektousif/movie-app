import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useFriends, useRecMutations } from '@/data/hooks';
import type { Media } from '@/domain/types';
import { AppText, Avatar, Button, Field, Sheet, colors, space, useToast } from '@/ui';

const PROMPTS = [
  'Why this one for her?',
  'What made you think of them?',
  'Tell them what to expect.',
  'Is it a rainy-day watch?',
];

function Form({ media, onClose }: { media: Media; onClose: () => void }) {
  const { data: friends } = useFriends();
  const { send } = useRecMutations();
  const toast = useToast();
  const [picked, setPicked] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [prompt] = useState(() => PROMPTS[Math.floor(Math.random() * PROMPTS.length)]!);

  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const submit = () => {
    send.mutate(
      { toIds: picked, mediaId: media.id, message: message.trim() },
      {
        onSuccess: () => {
          onClose();
          toast.show({
            message: picked.length > 1 ? `Sent to ${picked.length} friends` : 'Recommendation sent',
          });
        },
        onError: () => toast.show({ message: 'Couldn’t send. Try again.' }),
      },
    );
  };
  return (
    <>
      <AppText variant="caption" color={colors.muted} style={{ marginBottom: space.s8 }}>
        Who is it for?
      </AppText>
      <View
        style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s16, marginBottom: space.s16 }}
      >
        {(friends ?? []).map((f) => {
          const on = picked.includes(f.id);
          return (
            <Pressable
              key={f.id}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              accessibilityLabel={f.name}
              onPress={() => toggle(f.id)}
              style={{ alignItems: 'center', gap: space.s4, minWidth: 56, opacity: on ? 1 : 0.6 }}
            >
              <View
                style={{
                  borderRadius: 24,
                  borderWidth: 2,
                  borderColor: on ? colors.copper : 'transparent',
                  padding: 2,
                }}
              >
                <Avatar name={f.name} color={f.color} size={44} />
              </View>
              <AppText variant="caption">{f.name}</AppText>
            </Pressable>
          );
        })}
      </View>
      <Field
        label={prompt}
        placeholder="Write it like you’d say it"
        value={message}
        onChangeText={setMessage}
        multiline
        maxLength={280}
        style={{ minHeight: 88, textAlignVertical: 'top' }}
      />
      <View style={{ marginTop: space.s16 }}>
        <Button
          label={send.isPending ? 'Sending…' : 'Send'}
          fullWidth
          disabled={!picked.length || !message.trim() || send.isPending}
          onPress={submit}
        />
      </View>
    </>
  );
}

export function RecommendSheet({
  media,
  visible,
  onClose,
}: {
  media: Media;
  visible: boolean;
  onClose: () => void;
}) {
  return (
    <Sheet visible={visible} onClose={onClose} title={`Recommend ${media.title}`}>
      {visible ? <Form media={media} onClose={onClose} /> : null}
    </Sheet>
  );
}
