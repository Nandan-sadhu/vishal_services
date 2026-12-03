import React from 'react';
import TrackClient from './TrackClient';

export const metadata = {
  title: 'Track Your Request – VISHAL SERVICES',
  description:
    'Track the real-time status of your document print or digital service request using your Submission ID and registered mobile number.',
};

export default function TrackPage({
  searchParams,
}: {
  searchParams?: { code?: string };
}) {
  const initialCode = searchParams?.code || '';
  return <TrackClient initialCode={initialCode} />;
}
