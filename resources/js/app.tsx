import { createInertiaApp, type ResolvedComponent } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';
import type { ReactNode } from 'react';
import { AppLayout } from '@/Layouts/AppLayout';
import './styles/global.css';

/** Pages shown without the app shell. */
const bare = new Set(['SignIn']);

createInertiaApp({
  title: (title) => (title ? `${title} · ERP Suite` : 'ERP Suite'),
  resolve: (name) => {
    const pages = import.meta.glob<{ default: ResolvedComponent }>('./Pages/**/*.tsx', { eager: true });
    const page = pages[`./Pages/${name}.tsx`];
    if (!page) throw new Error(`Page not found: ${name}`);
    if (!bare.has(name) && !page.default.layout) {
      page.default.layout = (p: ReactNode) => <AppLayout>{p}</AppLayout>;
    }
    return page;
  },
  setup({ el, App, props }) {
    createRoot(el!).render(<App {...props} />);
  },
  progress: { color: '#8F7FD6' },
});
