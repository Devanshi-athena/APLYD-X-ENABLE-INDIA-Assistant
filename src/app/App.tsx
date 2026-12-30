import { Suspense } from 'react';
import { createHashRouter, Navigate, Outlet, RouterProvider, useLocation } from 'react-router';
import { SettingsProvider, useSettings } from '@/core/settings/SettingsContext';
import { ScanProvider } from '@/shared/scanning/ScanProvider';
import { TabBar, useImmersive } from '@/shared/ui/TabBar';
import { modules } from '@/modules/registry';
import { HomePage } from './HomePage';
import { SettingsPage } from './SettingsPage';
import { OnboardingPage } from './OnboardingPage';

function Layout() {
  const { settings } = useSettings();
  const { pathname } = useLocation();
  const immersive = useImmersive();
  if (!settings.onboarded && pathname !== '/welcome') return <Navigate to="/welcome" replace />;
  return (
    <ScanProvider>
      <div className={`shell ${immersive ? '' : 'shell--tabs'}`}>
        <Suspense fallback={<div className="page" aria-busy="true" />}>
          <Outlet />
        </Suspense>
        {!immersive && <TabBar />}
      </div>
    </ScanProvider>
  );
}

// Hash routing: works on any static host and inside a native wrapper with no rewrites.
const router = createHashRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'welcome', element: <OnboardingPage /> },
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
