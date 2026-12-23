import {
  Briefcase,
  FileCheck,
  BookOpen,
  Plane,
  Globe,
  ShieldCheck,
  Users,
  Stamp,
} from 'lucide-react';

const ICON_MAP = {
  Briefcase,
  FileCheck,
  BookOpen,
  Plane,
  Globe,
  ShieldCheck,
  Users,
  Stamp,
};

export default function ServiceIcon({ name, className = 'w-6 h-6' }) {
  const Icon = ICON_MAP[name] || Briefcase;
  return <Icon className={className} />;
}
