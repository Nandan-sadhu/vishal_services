import React from 'react';
import { getBusinessSettings, getServices } from '@/lib/repository';
import UploadClient from './UploadClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'DOCUMENT DROP – Upload Your Documents | VISHAL SERVICES',
  description:
    'Don’t know how to send an email? No problem! Simply upload your documents here, and Vishal Services will receive them directly.',
};

export default async function UploadPage({
  searchParams,
}: {
  searchParams?: { service?: string };
}) {
  const [services, settings] = await Promise.all([
    getServices(),
    getBusinessSettings(),
  ]);
  const initialService = searchParams?.service || '';

  return (
    <UploadClient
      services={services}
      initialService={initialService}
      settings={settings}
    />
  );
}
