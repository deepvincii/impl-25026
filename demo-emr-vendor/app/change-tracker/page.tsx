'use client';

import ChangeTrackerMock from '@/components/ChangeTrackerMock';

export default function ChangeTrackerPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-background">
      <div className="container mx-auto px-4 py-8">
        <ChangeTrackerMock />
      </div>
    </div>
  );
}
