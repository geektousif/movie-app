import { useRecs } from '@/data/hooks';
import type { RecItem } from '@/domain/types';
import { QueryBoundary, space } from '@/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { RecCard } from '../recs/RecCard';
import { RespondSheet, type RespondKind } from '../recs/RespondSheet';

export function RecsPanel({ direction }: { direction: 'received' | 'sent' }) {
  const router = useRouter();
  const recs = useRecs();
  const [responding, setResponding] = useState<{ rec: RecItem; kind: RespondKind } | null>(null);
  const mine = (d: RecItem[]) =>
    d.filter((r) => (direction === 'received' ? r.toId === 'u_me' : r.fromId === 'u_me'));
  return (
    <View style={{ gap: space.s16 }}>
      <QueryBoundary
        query={recs}
        isEmpty={(d) => mine(d).length === 0}
        empty={
          direction === 'received'
            ? {
                title: 'Nothing yet',
                body: 'When a friend recommends something, it lands here with their note.',
              }
            : {
                title: 'You haven’t sent any',
                body: 'Open any title and tap Recommend to send one with a personal note.',
                actionLabel: 'Find a title',
                onAction: () => router.push('/search'),
              }
        }
      >
        {(d) =>
          mine(d).map((r) => (
            <RecCard
              key={r.id}
              rec={r}
              direction={direction}
              onRespond={(rec, kind) => setResponding({ rec, kind })}
            />
          ))
        }
      </QueryBoundary>
      <RespondSheet
        rec={responding?.rec ?? null}
        kind={responding?.kind ?? null}
        onClose={() => setResponding(null)}
      />
    </View>
  );
}
