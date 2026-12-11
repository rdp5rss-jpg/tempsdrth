import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const AdminApp = lazy(() => import('./admin/AdminApp.tsx'));

const isAdminRoute =
  window.location.pathname === '/admin' ||
  window.location.pathname.startsWith('/admin/');

createRoot(document.getElementById('root')!).render(
  isAdminRoute ? (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF6F1] flex items-center justify-center p-6">
          <div className="h-9 w-9 animate-spin rounded-full border-3 border-[#F47920]/25 border-t-[#F47920]" />
        </div>
      }
    >
      <AdminApp />
    </Suspense>
  ) : (
    <App />
  ),
);
