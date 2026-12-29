import { Suspense } from 'react';
import { createHashRouter, Outlet, RouterProvider } from 'react-router';
import { SettingsProvider } from '@/core/settings/SettingsContext';
import { ScanProvider } from '@/shared/scanning/ScanProvider';
import { DemoBanner } from '@/shared/components/DemoBanner';
import { modules } from '@/modules/registry';
import { HomePage } from './HomePage';
import { SettingsPage } from './SettingsPage';

function Layout() {
  return (
    <ScanProvider>
      <DemoBanner />
      <Suspense fallback={<p className="page">…</p>}>
        <Outlet />
      </Suspense>
    </ScanProvider>
  );
}

// Hash routing: works on any static host and inside a native wrapper with no rewrites.
const router = createHashRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'settings', element: <SettingsPage /> },
      ...modules.map((m) => ({ path: `${m.id}/*`, element: <m.Component /> })),
      { path: '*', element: <HomePage /> },
    ],
  },
]);

export function App() {
  return (
    <SettingsProvider>
      <RouterProvider router={router} />
    </SettingsProvider>
  );
}
