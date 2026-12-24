'use client';

import { Suspense } from 'react';
import { UsersListing } from '@/features/users/users-listing';

export default function UsersPage() {
  return (
    <Suspense>
      <UsersListing />
    </Suspense>
  );
}
