import { useLibrary, useListMutations, useLists } from '@/data/hooks';
import type { ListItemInput, UserList } from '@/domain/types';
import {
  AppText,
  Button,
  ConfirmSheet,
  Field,
  MediaRow,
  QueryBoundary,
  Screen,
  SegmentedControl,
  Sheet,
  SheetOption,
  colors,
  hit,
  space,
} from '@/ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

/** Local draft, saved on blur. Remounted (via key) when the saved value changes. */
function SavedField({
  label,
  saved,
  onSave,
}: {
  label: string;
  saved: string;
  onSave: (v: string) => void;
}) {
  const [v, setV] = useState(saved);
  return (
    <Field label={label} value={v} onChangeText={setV} onBlur={() => v !== saved && onSave(v)} />
  );
}

function Body({ list }: { list: UserList }) {
  const router = useRouter();
  const { update, setItems, remove } = useListMutations();
  const library = useLibrary();
  const [sheet, setSheet] = useState<'add' | 'delete' | null>(null);

  const items: ListItemInput[] = list.items.map(({ mediaId, note }) => ({ mediaId, note }));
  const save = (next: ListItemInput[]) => setItems.mutate({ id: list.id, items: next });
  const move = (i: number, d: -1 | 1) => {
    const next = [...items];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j]!, next[i]!];
    save(next);
  };
  const candidates = (library.data ?? []).filter(
    (e) => !list.items.some((i) => i.mediaId === e.mediaId),
  );
  const minutes = list.items.reduce(
    (n, i) => n + (i.media.type === 'movie' ? i.media.runtimeMin : 0),
    0,
  );

  return (
    <View style={{ gap: space.s16 }}>
      <SavedField
        key={`n-${list.name}`}
        label="Name"
        saved={list.name}
        onSave={(v) => v.trim() && update.mutate({ id: list.id, patch: { name: v.trim() } })}
      />
      <SavedField
        key={`d-${list.description}`}
        label="Description"
        saved={list.description}
        onSave={(v) => update.mutate({ id: list.id, patch: { description: v } })}
      />
      <SegmentedControl
        value={list.visibility}
        onChange={(v) => update.mutate({ id: list.id, patch: { visibility: v } })}
        options={[
          { value: 'private', label: 'Private' },
          { value: 'friends', label: 'Friends' },
        ]}
      />
      <AppText variant="caption" color={colors.muted}>
        {list.items.length} titles
        {minutes ? ` · ${Math.floor(minutes / 60)} h ${minutes % 60} min of films` : ''}
      </AppText>

      {list.items.length === 0 ? (
        <AppText color={colors.muted}>This list is empty. Add a title to begin.</AppText>
      ) : null}
      {list.items.map((item, i) => (
        <View
          key={item.mediaId}
          style={{
            gap: space.s8,
            paddingBottom: space.s12,
            borderBottomWidth: 1,
            borderBottomColor: colors.line,
          }}
        >
          <MediaRow
            media={item.media}
            subtitle={`${i + 1} of ${list.items.length}`}
            onPress={() => router.push({ pathname: '/media/[id]', params: { id: item.mediaId } })}
            right={
              <View style={{ flexDirection: 'row' }}>
                {(
                  [
                    ['↑', -1, 'Move up'],
                    ['↓', 1, 'Move down'],
                  ] as const
                ).map(([glyph, d, label]) => (
                  <Pressable
                    key={label}
                    accessibilityRole="button"
                    accessibilityLabel={`${label}: ${item.media.title}`}
                    disabled={(d === -1 && i === 0) || (d === 1 && i === list.items.length - 1)}
                    onPress={() => move(i, d)}
                    style={{
                      width: hit,
                      height: hit,
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity:
                        (d === -1 && i === 0) || (d === 1 && i === list.items.length - 1) ? 0.3 : 1,
                    }}
                  >
                    <AppText>{glyph}</AppText>
                  </Pressable>
                ))}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${item.media.title}`}
                  onPress={() => save(items.filter((x) => x.mediaId !== item.mediaId))}
                  style={{
                    width: hit,
                    height: hit,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <AppText color={colors.burgundyLit}>✕</AppText>
                </Pressable>
              </View>
            }
          />
          <Field
            placeholder="A note for this title"
            defaultValue={item.note}
            onEndEditing={(e) =>
              e.nativeEvent.text !== item.note &&
              save(
                items.map((x) =>
                  x.mediaId === item.mediaId ? { ...x, note: e.nativeEvent.text } : x,
                ),
              )
            }
            style={{ fontFamily: 'Newsreader_400Regular_Italic', fontSize: 16 }}
          />
        </View>
      ))}

      <Button label="Add a title" variant="ghost" fullWidth onPress={() => setSheet('add')} />
      <Button label="Delete list" variant="ghost" fullWidth onPress={() => setSheet('delete')} />

      <Sheet visible={sheet === 'add'} onClose={() => setSheet(null)} title="Add from your library">
        {candidates.length ? (
          candidates.map((c) => (
            <SheetOption
              key={c.mediaId}
              title={c.media.title}
              subtitle={`${c.media.year} · ${c.media.genres[0] ?? ''}`}
              onPress={() => {
                setSheet(null);
                save([...items, { mediaId: c.mediaId, note: '' }]);
              }}
            />
          ))
        ) : (
          <AppText color={colors.muted}>Everything in your library is already here.</AppText>
        )}
      </Sheet>
      <ConfirmSheet
        visible={sheet === 'delete'}
        title="Delete this list?"
        body="The titles stay in your library."
        confirmLabel="Delete"
        onClose={() => setSheet(null)}
        onConfirm={() => remove.mutate(list.id, { onSuccess: () => router.back() })}
      />
    </View>
  );
}

export default function ListScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const lists = useLists();
  const list = lists.data?.find((l) => l.id === id);
  return (
    <Screen back kicker="List" title={list?.name ?? ''}>
      <QueryBoundary query={{ ...lists, data: list }}>{(l) => <Body list={l} />}</QueryBoundary>
    </Screen>
  );
}
