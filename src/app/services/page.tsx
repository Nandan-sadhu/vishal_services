import React from 'react';
import { getServices } from '@/lib/repository';
import ServicesClient from './ServicesClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Our Services – VISHAL SERVICES',
  description:
    'Browse all 30+ services offered by Vishal Services: Xerox, Printing, Aadhaar, AEPS Banking, Bill Payments, Ticket Booking, and Online Government Applications.',
};

export default async function ServicesPage() {
  const services = await getServices();

  return <ServicesClient initialServices={services} />;
}
