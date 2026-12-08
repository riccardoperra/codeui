import { createFileRoute } from '@tanstack/react-router';
import Link from 'fumadocs-core/link';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { ThemeSwitch } from 'fumadocs-ui/layouts/shared/slots/theme-switch';
import { LandingShowcase } from '@/components/landing-showcase';
import { homeOptions } from '@/lib/layout.shared';

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: 'CodeUI' },
      {
        name: 'description',
        content:
          'UI components you can theme with CSS. Use Inkstone tokens, style semantic HTML, or start with the Solid kit.',
      },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <HomeLayout {...homeOptions()} slots={{ themeSwitch: ThemeSwitch }}>
      <div className="home landing">
        <section className="landing-intro">
          <h1>UI components you can theme with CSS.</h1>
          <p>Use Inkstone tokens, style semantic HTML with modern CSS, or start with the Solid kit.</p>
          <div className="landing-actions">
            <Link href="/docs" className="cui-button" data-variant="primary" data-size="md">
              Read the docs <span aria-hidden="true">→</span>
            </Link>
            <Link className="landing-link" href="/docs/components">
              Browse components
            </Link>
          </div>
          <p className="landing-credit">
            Originally built for <a href="https://codeimage.dev/">CodeImage</a>.
          </p>
        </section>

        <LandingShowcase />
      </div>
    </HomeLayout>
  );
}
