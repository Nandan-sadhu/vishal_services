import React from 'react';
import {
  Copy,
  Printer,
  FileText,
  Image,
  UserSquare2,
  ScanLine,
  Layers,
  BookOpen,
  FileCheck,
  CreditCard,
  CheckCircle2,
  ShieldCheck,
  Shield,
  Banknote,
  Receipt,
  Send,
  Zap,
  Flame,
  Smartphone,
  Wifi,
  Plane,
  Train,
  Bus,
  Contact,
  Vote,
  Globe2,
  GraduationCap,
  Award,
  HelpCircle,
  LucideIcon,
} from 'lucide-react';

interface ServiceIconProps {
  name: string;
  className?: string;
}

const iconMap: Record<string, LucideIcon> = {
  Copy,
  Printer,
  FileText,
  Image,
  UserSquare2,
  ScanLine,
  Layers,
  BookOpen,
  FileCheck,
  CreditCard,
  CheckCircle2,
  ShieldCheck,
  Shield,
  Banknote,
  Receipt,
  Send,
  Zap,
  Flame,
  Smartphone,
  Wifi,
  Plane,
  Train,
  Bus,
  Contact,
  Vote,
  Globe2,
  GraduationCap,
  Award,
};

export default function ServiceIcon({ name, className = 'w-6 h-6' }: ServiceIconProps) {
  const IconComponent = iconMap[name] || HelpCircle;
  return <IconComponent className={className} />;
}
