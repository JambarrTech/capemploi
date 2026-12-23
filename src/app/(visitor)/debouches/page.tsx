import type { Metadata } from 'next';
import { OrientationPage } from '@/features/orientation/OrientationPage';

export const metadata: Metadata = { title: 'Débouchés et orientation' };

export default function Page() {
  return <OrientationPage />;
}
