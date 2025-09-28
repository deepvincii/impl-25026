'use client';

import ChangeTrackerMock from '@/components/ChangeTrackerMock';
import AppLayout from '@/components/AppLayout';

export default function ChangeTrackerPage() {
  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8">
        <ChangeTrackerMock />
      </div>
    </AppLayout>
  );
}
