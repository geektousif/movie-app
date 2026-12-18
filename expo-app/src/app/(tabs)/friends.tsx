import { useRecs, useRequests } from '@/data/hooks';
import { FriendsPanel } from '@/features/friends/FriendsPanel';
import { RecsPanel } from '@/features/friends/RecsPanel';
import { Screen, SegmentedControl } from '@/ui';
import { useState } from 'react';

type Seg = 'friends' | 'received' | 'sent';

export default function Friends() {
  const [seg, setSeg] = useState<Seg>('received');
  const { data: recs } = useRecs();
  const { data: reqs } = useRequests();
  const unseen = recs?.filter((r) => r.toId === 'u_me' && r.status === 'sent').length ?? 0;
  const pending = reqs?.filter((r) => r.to.id === 'u_me').length ?? 0;
  return (
    <Screen tab title="Friends">
      <SegmentedControl
        value={seg}
        onChange={setSeg}
        options={[
          { value: 'received', label: unseen ? `Received ${unseen}` : 'Received' },
          { value: 'sent', label: 'Sent' },
          { value: 'friends', label: pending ? `Friends ${pending}` : 'Friends' },
        ]}
      />
      {seg === 'friends' ? <FriendsPanel /> : <RecsPanel direction={seg} />}
    </Screen>
  );
}
