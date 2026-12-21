import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import Link from 'fumadocs-core/link';
import { useTheme } from 'fumadocs-ui/provider/base';
import { setPalette, usePalette, type Palette } from './palette-switch';
import { useSolidDemo } from './solid-demo';

type ThemeChoice = Palette | 'custom';

const inkstone = { accent: '#0076cf', radius: 1 };
const iris = { accent: '#7c60de', radius: 0.875 };

function brandText(hex: string) {
  const channels = [1, 3, 5].map(offset => {
    const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  const [red, green, blue] = channels;
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue > 0.179 ? '#000000' : '#ffffff';
}

function themeCss(choice: ThemeChoice, overrides: Record<string, string>) {
  if (choice === 'inkstone') return '@import "@codeui/inkstone/theme.css";';
  if (choice !== 'custom') {
    return `@import "@codeui/inkstone/theme.css";\n@import "@codeui/inkstone/${choice}.css";`;
  }
  const declarations = Object.entries(overrides).map(([name, value]) => `  ${name}: ${value};`);
  return ['.my-theme {', ...declarations, '}'].join('\n');
}

export function LandingShowcase() {
  const { resolvedTheme, setTheme } = useTheme();
  const palette = usePalette();
  const [custom, setCustom] = useState(false);
  const [settings, setSettings] = useState({ accent: '#8055cb', radius: 0 });
  const [copyStatus, setCopyStatus] = useState('');
  const code = useRef<HTMLElement>(null);

  const selection = custom ? 'custom' : palette === 'obsidian' && resolvedTheme !== 'dark' ? 'inkstone' : palette;
  const presets = {
    inkstone,
    obsidian: inkstone,
    iris,
    blume: { accent: resolvedTheme === 'dark' ? '#755ae4' : '#6f57d8', radius: 1 },
    custom: settings,
  };
  const visible = presets[selection];
  const packaged = selection !== 'inkstone' && selection !== 'custom';
  const { accent, radius } = settings;
  const overrides = useMemo(
    () => ({
      '--cui-action-brand-base': accent,
      '--cui-action-brand-text': brandText(accent),
      '--cui-radius-scale': String(radius),
      '--cui-island-gap': '0px',
    }),
    [accent, radius],
  );
  const css = themeCss(selection, overrides);

  useEffect(() => {
    if (!custom) return;
    const style = document.documentElement.style;
    const entries = Object.entries(overrides);
    const previous = entries.map(([name]) => [
      name,
      style.getPropertyValue(name),
      style.getPropertyPriority(name),
    ]);
    for (const [name, value] of entries) style.setProperty(name, value);
    return () => {
      for (const [name, value, priority] of previous) {
        if (value) style.setProperty(name, value, priority);
        else style.removeProperty(name);
      }
    };
  }, [custom, overrides]);

  function choose(next: ThemeChoice) {
    setCopyStatus('');
    setCustom(next === 'custom');
    setPalette(next === 'custom' ? 'inkstone' : next);
    if (next === 'obsidian' && resolvedTheme !== 'dark') setTheme('dark');
  }

  const changeAccent = useCallback(
    (next: string) => {
      setCopyStatus('');
      setSettings({ accent: next, radius: visible.radius });
      setCustom(true);
      setPalette('inkstone');
    },
    [visible.radius],
  );

  function changeRadius(next: number) {
    setSettings({ accent: visible.accent, radius: next });
    choose('custom');
  }

  async function copyCss(event: MouseEvent<HTMLButtonElement>) {
    event.currentTarget.focus({ preventScroll: true });
    try {
      await navigator.clipboard.writeText(css);
      setCopyStatus('CSS copied.');
    } catch {
      const selection = document.getSelection();
      if (code.current) selection?.selectAllChildren(code.current);
      setCopyStatus('CSS selected. Use your browser’s copy command.');
    }
  }

  return (
    <div data-landing-custom={custom ? '' : undefined}>
      <section className="landing-showcase" aria-labelledby="gallery-title">
        <header className="landing-section-header">
          <div>
            <h2 id="gallery-title">Try the components</h2>
            <p>Choose a palette or change the accent and corner radius across the page.</p>
          </div>
          <Link className="landing-link" href="/docs/components">
            All components <span aria-hidden="true">→</span>
          </Link>
        </header>
        <div className="landing-toolbar">
          <fieldset className="landing-theme-choices" aria-label="Palette">
            {paletteCards.map(({ id, name }) => (
              <label key={id}>
                <input
                  type="radio"
                  name="landing-theme"
                  value={id}
                  checked={selection === id}
                  onChange={() => choose(id)}
                />
                <span>{id === 'custom' ? 'Custom CSS' : name}</span>
              </label>
            ))}
          </fieldset>
          <div className="landing-theme-controls">
            <AccentPicker accent={visible.accent} onChange={changeAccent} />
            <label className="landing-radius">
              <span>
                Radius <output>{visible.radius}</output>
              </span>
              <input
                aria-label="Corner radius"
                type="range"
                min="0"
                max="1.5"
                step="0.025"
                value={visible.radius}
                onChange={event => changeRadius(event.currentTarget.valueAsNumber)}
              />
            </label>
          </div>
          <button
            type="button"
            className="cui-button landing-css-trigger"
            data-size="sm"
            data-variant="secondary"
            popoverTarget="landing-css"
            onClick={() => setCopyStatus('')}
          >
            CSS overrides <span aria-hidden="true">▾</span>
          </button>
          <div
            className="landing-css-popover"
            id="landing-css"
            popover="auto"
            aria-labelledby="landing-css-title"
          >
            <h3 id="landing-css-title">Theme CSS</h3>
            <p>
              {packaged
                ? `Set data-cui-palette="${selection}" on your theme scope.`
                : selection === 'custom'
                  ? 'Apply this class to your theme scope.'
                  : 'Load the base theme to use Inkstone.'}
            </p>
            <pre tabIndex={0}>
              <code ref={code}>{css}</code>
            </pre>
            <footer>
              <Link
                className="landing-link"
                href={
                  packaged
                    ? `/docs/css/theming#${selection}`
                    : '/docs/foundations/theming#override-tokens-with-plain-css'
                }
              >
                Theming guide <span aria-hidden="true">↗</span>
              </Link>
              <button
                type="button"
                className="cui-button"
                data-variant="secondary"
                data-size="sm"
                onClick={copyCss}
              >
                Copy CSS
              </button>
            </footer>
            <p className="landing-copy-status" role="status">
              {copyStatus}
            </p>
          </div>
        </div>

        <div className="landing-gallery">
          <div className="landing-column">
            <DemoTile
              demo="showcase/calendar"
              title="Pick a date"
              component="Calendar"
              href="/docs/components/calendar"
            />
            <DemoTile
              demo="showcase/pagination"
              title="Browse invoices"
              component="Pagination"
              href="/docs/components/pagination"
            />
          </div>
          <div className="landing-column">
            <ReleaseTable />
            <DemoTile
              demo="showcase/tabs"
              title="Project activity"
              component="Tabs"
              href="/docs/components/tabs"
            />
          </div>
          <div className="landing-column">
            <DemoTile
              demo="showcase/progress"
              title="File upload"
              component="Progress"
              href="/docs/components/progress"
            />
            <ServiceNotices />
          </div>
        </div>
      </section>

      <PackageDiagram selection={selection} accent={accent} onSelect={choose} />
    </div>
  );
}

function AccentPicker({ accent, onChange }: { accent: string; onChange: (value: string) => void }) {
  const demo = useSolidDemo('showcase/accent-picker');
  const ref = demo.host.ref;
  useEffect(() => {
    const host = ref.current;
    const change = (event: Event) => onChange((event as CustomEvent<string>).detail);
    host?.addEventListener('codeui-accent-change', change);
    return () => host?.removeEventListener('codeui-accent-change', change);
  }, [ref, onChange]);

  return (
    <div>
      {demo.hydration}
      <div {...demo.host} className="landing-accent" data-accent={accent} />
    </div>
  );
}

function DemoTile({
  demo: name,
  title,
  component,
  href,
}: {
  demo: string;
  title: string;
  component: string;
  href: string;
}) {
  const demo = useSolidDemo(name);
  return (
    <article className="landing-tile">
      <h3>{title}</h3>
      <div className="landing-demo">
        {demo.hydration}
        <div {...demo.host} />
      </div>
      <Link className="landing-link" href={href}>
        {component} <span aria-hidden="true">↗</span>
      </Link>
    </article>
  );
}

const releases = [
  { version: '2.4.0', channel: 'Stable', date: '2026-12-07', label: 'Dec 7' },
  { version: '2.5.0', channel: 'Preview', date: '2026-12-04', label: 'Dec 4' },
  { version: '2.3.1', channel: 'Stable', date: '2026-12-02', label: 'Dec 2' },
] as const;

function ReleaseTable() {
  return (
    <article className="landing-tile">
      <h3>Recent releases</h3>
      <div
        className="cui-table-scroll-area"
        data-cui="table-scroll-area"
        role="region"
        aria-label="Recent releases"
        tabIndex={0}
      >
        <table
          className="cui-table"
          data-cui="table"
          data-size="sm"
          data-striped="true"
          aria-label="Recent releases"
        >
          <thead>
            <tr>
              <th scope="col">Version</th>
              <th scope="col">Channel</th>
              <th scope="col">Released</th>
            </tr>
          </thead>
          <tbody>
            {releases.map(({ version, channel, date, label }) => (
              <tr key={version}>
                <th scope="row">{version}</th>
                <td>
                  <span
                    className="cui-badge"
                    data-cui="badge"
                    data-tone="neutral"
                    data-variant="soft"
                    data-size="sm"
                  >
                    <span className="cui-badge-label" data-cui="badge-label">
                      {channel}
                    </span>
                  </span>
                </td>
                <td>
                  <time dateTime={date}>{label}</time>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Link className="landing-link" href="/docs/components/table">
        Table <span aria-hidden="true">↗</span>
      </Link>
    </article>
  );
}

function ServiceNotices() {
  return (
    <article className="landing-tile">
      <h3>Service notices</h3>
      <div className="cui-alert" data-cui="alert" data-tone="neutral" data-fluid>
        <div className="cui-alert-title" data-cui="alert-title">
          Maintenance tonight
        </div>
        <div className="cui-alert-description" data-cui="alert-description">
          Scheduled for 22:00 UTC.
        </div>
      </div>
      <div className="cui-alert" data-cui="alert" data-tone="warning" data-fluid>
        <span className="cui-alert-icon" data-cui="alert-icon" aria-hidden="true">
          <svg className="cui-icon" viewBox="0 0 20 20" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 10-2 0v4a1 1 0 102 0V6zm-1 8a1 1 0 100-2 1 1 0 000 2z"
              clipRule="evenodd"
            />
          </svg>
        </span>
        <div className="cui-alert-title" data-cui="alert-title">
          Storage nearly full
        </div>
        <div className="cui-alert-description" data-cui="alert-description">
          You have used 92% of your storage.
        </div>
      </div>
      <Link className="landing-link" href="/docs/components/alert">
        Alert <span aria-hidden="true">↗</span>
      </Link>
    </article>
  );
}

const paletteCards = [
  {
    id: 'inkstone',
    name: 'Inkstone',
    description: 'Default light and dark',
    swatches: ['var(--cui-surface-panel)', 'var(--cui-surface-input)', 'var(--cui-action-brand-base)'],
  },
  {
    id: 'obsidian',
    name: 'Obsidian',
    description: 'Black surfaces in dark mode',
    swatches: ['var(--cui-surface-panel)', 'var(--cui-surface-canvas)', 'var(--cui-action-brand-base)'],
  },
  {
    id: 'iris',
    name: 'Iris',
    description: 'Lavender in light and dark',
    swatches: ['var(--cui-surface-panel)', 'var(--cui-surface-input)', 'var(--cui-action-brand-base)'],
  },
  {
    id: 'blume',
    name: 'Blume',
    description: 'Cool greys with a purple accent',
    swatches: ['var(--cui-surface-panel)', 'var(--cui-surface-input)', 'var(--cui-action-brand-base)'],
  },
  {
    id: 'custom',
    name: 'Your theme',
    description: 'Override the tokens in CSS',
    swatches: ['#1c1c1c', '#292929'],
  },
] as const;

function PackageDiagram({
  selection,
  accent,
  onSelect,
}: {
  selection: ThemeChoice;
  accent: string;
  onSelect: (choice: ThemeChoice) => void;
}) {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const diagram = ref.current;
    if (
      !diagram ||
      !('IntersectionObserver' in window) ||
      !matchMedia('(prefers-reduced-motion: no-preference)').matches
    )
      return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        if (document.documentElement.dataset.cuiInput !== 'keyboard') diagram.dataset.play = '';
        observer.disconnect();
      },
      { threshold: 0.2 },
    );
    observer.observe(diagram);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="landing-system" aria-labelledby="system-title">
      <header className="landing-section-header">
        <div>
          <h2 id="system-title">From tokens to components</h2>
          <p>Choose the values that define your theme. The styles and components read those same values.</p>
        </div>
        <Link className="landing-link" href="/docs/foundations/token-generation">
          Token build <span aria-hidden="true">↗</span>
        </Link>
      </header>

      <ol className="landing-flow" role="list" ref={ref}>
        <li className="landing-stage">
          <Link className="landing-package" href="/docs/foundations/tokens">
            <h3>Design tokens</h3>
            <code>@codeui/inkstone</code>
          </Link>
          <div className="landing-palettes" role="group" aria-label="Preview a theme">
            {paletteCards.map(({ id, name, description, swatches }) => (
              <button key={id} type="button" aria-pressed={selection === id} onClick={() => onSelect(id)}>
                <span
                  className="landing-swatches"
                  aria-hidden="true"
                  data-cui-theme={id === 'iris' ? 'light' : 'dark'}
                  data-cui-palette={id === 'custom' ? 'inkstone' : id}
                >
                  {(id === 'custom' ? [...swatches, accent] : swatches).map((color, index) => (
                    <i key={index} style={{ backgroundColor: color }} />
                  ))}
                </span>
                <span>
                  <strong>{name}</strong>
                  <small>{description}</small>
                </span>
              </button>
            ))}
          </div>
          <span className="landing-connector" aria-hidden="true" />
        </li>

        <li className="landing-stage">
          <Link className="landing-package" href="/docs/css">
            <h3>Component CSS</h3>
            <code>@codeui/styles</code>
          </Link>
          <ul className="landing-css-layers" role="list">
            <li>
              <span>Custom properties</span>
              <code>var(--cui-…)</code>
            </li>
            <li>
              <span>Cascade layers</span>
              <code>@layer cui</code>
            </li>
            <li>
              <span>State and variant selectors</span>
              <div className="landing-selectors">
                <code>:focus-visible</code>
                <code>[data-selected]</code>
                <code>[data-variant]</code>
              </div>
            </li>
          </ul>
          <span className="landing-connector" aria-hidden="true" />
        </li>

        <li className="landing-stage">
          <h3>Use it in your app</h3>
          <div className="landing-outputs">
            <Link className="landing-package" href="/docs/css/markup">
              <strong>Semantic HTML</strong>
              <small>Style your markup in any framework.</small>
            </Link>
            <Link className="landing-package" href="/docs/components">
              <strong>Solid components</strong>
              <code>@codeui/solid</code>
              <small>Built on Kobalte for keyboard interaction and focus.</small>
            </Link>
          </div>
        </li>
      </ol>
    </section>
  );
}
