import { useSyncExternalStore } from 'react';
import { ThemeSwitch, type ThemeSwitchProps } from 'fumadocs-ui/layouts/shared/slots/theme-switch';
import { DocsSelect } from '@/components/docs-select';

const palettes = { inkstone: 'Inkstone', obsidian: 'Obsidian', iris: 'Iris', opal: 'Opal' };
export type Palette = keyof typeof palettes;

/** The examples app keeps the palette under the same key, so a visitor keeps it between the two. */
export const paletteKey = 'palette';

const root = () => document.documentElement;
function read(): Palette {
  const value = root().getAttribute('data-cui-palette');
  return value === 'obsidian' || value === 'iris' || value === 'opal' ? value : 'inkstone';
}
const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(root(), { attributes: true, attributeFilter: ['data-cui-palette'] });
  return () => observer.disconnect();
};

export function setPalette(next: Palette) {
  if (read() === next) return;
  if (next !== 'inkstone') root().setAttribute('data-cui-palette', next);
  else root().removeAttribute('data-cui-palette');
  try {
    localStorage.setItem(paletteKey, next);
  } catch {
    // Private windows can refuse storage. The palette still applies to this visit.
  }
}

export function usePalette() {
  return useSyncExternalStore(subscribe, read, (): Palette => 'inkstone');
}

export function ThemeAndPaletteSwitch(props: ThemeSwitchProps) {
  const palette = usePalette();

  return (
    <div className="inline-flex items-center gap-1.5">
      <ThemeSwitch {...props} />
      <DocsSelect
        aria-label="Palette"
        className="h-10 rounded-lg bg-fd-secondary px-2 text-sm focus-visible:outline-2 focus-visible:outline-fd-ring pointer-fine:h-8"
        value={palette}
        onChange={event => setPalette(event.currentTarget.value as Palette)}
      >
        {Object.entries(palettes).map(([value, name]) => (
          <option key={value} value={value}>{name}</option>
        ))}
      </DocsSelect>
    </div>
  );
}
