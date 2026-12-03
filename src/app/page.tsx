import React from 'react';
import { getPopularServices } from '@/lib/repository';
import HomeClient from './HomeClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const popularServices = await getPopularServices();

  return <HomeClient popularServices={popularServices} />;
}
