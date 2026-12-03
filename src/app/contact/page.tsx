import React from 'react';
import { getBusinessSettings, getServices } from '@/lib/repository';
import ContactClient from './ContactClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Contact Us & Location – VISHAL SERVICES',
  description:
    'Get in touch with Vishal Services. Location at Shop No - G27 KailashDham Hill View Colony, Dimna Road, Mango, Jamshedpur, phone number, WhatsApp contact, opening hours, and direct online enquiry form.',
};

export default async function ContactPage() {
  const [settings, services] = await Promise.all([
    getBusinessSettings(),
    getServices(),
  ]);
  return <ContactClient settings={settings} services={services} />;
}
