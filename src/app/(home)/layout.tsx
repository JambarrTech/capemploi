import type { ReactNode } from 'react';
import { VisitorShell } from '@/components/layout';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <VisitorShell>
      {children}
    </VisitorShell>
  );
}
