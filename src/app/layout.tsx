import type { Metadata } from 'next';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';

export const metadata: Metadata = {
  title: 'VISHAL SERVICES – Your One-Stop Digital Service Destination',
  description:
    'Xerox, Printing, Aadhaar Assistance, Bill Payments, Ticket Booking, AEPS Cash Withdrawal and Online Services under one roof. Instant document drop portal.',
  keywords: [
    'Vishal Services',
    'Xerox shop',
    'Document printing',
    'Aadhaar assistance',
    'Online form filling',
    'Bill payment center',
    'Passport photo',
    'Document drop portal',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="min-h-screen flex flex-col antialiased selection:bg-blue-600 selection:text-white">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
