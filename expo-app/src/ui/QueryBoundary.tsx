import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import { RowSkeleton } from './Skeleton';

type Props<T> = {
  query: Pick<UseQueryResult<T>, 'data' | 'isPending' | 'isError'> & { refetch: () => unknown };
  skeleton?: ReactNode;
  isEmpty?: (data: T) => boolean;
  empty?: { title: string; body: string; actionLabel?: string; onAction?: () => void };
  children: (data: T) => ReactNode;
};

/** One place that decides loading, error, empty or content for any query. */
export function QueryBoundary<T>({ query, skeleton, isEmpty, empty, children }: Props<T>) {
  if (query.isPending) return <>{skeleton ?? <RowSkeleton />}</>;
  if (query.isError || query.data === undefined)
    return <ErrorState onRetry={() => void query.refetch()} />;
  if (empty && isEmpty?.(query.data)) return <EmptyState {...empty} />;
  return <>{children(query.data)}</>;
}
