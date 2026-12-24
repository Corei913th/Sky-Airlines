'use client';

import { Suspense } from 'react';
import { UsersList } from './users-list';

export default function UsersPage() {
  return (
    <Suspense>
      <UsersList />
    </Suspense>
  );
}
