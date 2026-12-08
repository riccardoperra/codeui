import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { appName, gitConfig } from './shared';
import { ThemeAndPaletteSwitch } from '@/components/palette-switch';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span className="codeui-wordmark">
          <img src="/codeui.svg" alt="" width={24} height={24} />
          {appName}
        </span>
      ),
    },
    // On every layout, so the examples are one click from the home page and from any docs page.
    links: [{ text: 'Examples', url: '/examples', active: 'nested-url' }],
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
    // The theme switch plus the dark palette (Inkstone or Obsidian).
    slots: { themeSwitch: ThemeAndPaletteSwitch },
  };
}

/** The pages without a sidebar (home, examples) list the site's sections in their header. */
export function homeOptions(): BaseLayoutProps {
  const base = baseOptions();
  return {
    ...base,
    links: [{ text: 'Docs', url: '/docs' }, { text: 'Inkstone', url: '/docs/design' }, ...(base.links ?? [])],
  };
}
