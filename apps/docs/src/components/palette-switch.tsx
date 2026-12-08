import { useSyncExternalStore } from 'react';
import { ThemeSwitch, type ThemeSwitchProps } from 'fumadocs-ui/layouts/shared/slots/theme-switch';
import { cn } from '@/lib/cn';

export type Palette = 'inkstone' | 'obsidian';

/** The examples app keeps the palette under the same key, so a visitor keeps it between the two. */
export const paletteKey = 'palette';

const root = () => document.documentElement;
const read = (): Palette => (root().getAttribute('data-cui-palette') === 'obsidian' ? 'obsidian' : 'inkstone');
const isDark = () => root().classList.contains('dark');
/** Fumadocs marks dark mode with the `dark` class; the palette is `data-cui-palette`. */
const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(root(), { attributes: true, attributeFilter: ['class', 'data-cui-palette'] });
  return () => observer.disconnect();
};

export function setPalette(next: Palette) {
  if (read() === next) return;
  if (next === 'obsidian') root().setAttribute('data-cui-palette', 'obsidian');
  else root().removeAttribute('data-cui-palette');
  try {
    localStorage.setItem(paletteKey, next);
  } catch {
    // Private windows can refuse storage. The palette still applies to this visit.
  }
}

const palettes: { value: Palette; label: string; swatch: string }[] = [
  { value: 'inkstone', label: 'Inkstone palette', swatch: '#1c1c1c' },
  { value: 'obsidian', label: 'Obsidian palette', swatch: '#000000' },
];

/**
 * The sidebar's theme switch, with the dark palette beside it. Obsidian changes only dark mode,
 * so the palette choice shows only there.
 */
export function usePalette() {
  return useSyncExternalStore(subscribe, read, (): Palette => 'inkstone');
}

export function ThemeAndPaletteSwitch(props: ThemeSwitchProps) {
  const palette = usePalette();
  const dark = useSyncExternalStore(subscribe, isDark, () => false);

  return (
    <div className="inline-flex items-center gap-1.5">
      <ThemeSwitch {...props} />
      {dark && (
        <div role="radiogroup" aria-label="Dark palette" className="inline-flex items-center rounded-full border p-1">
          {palettes.map(item => (
            <button
              key={item.value}
              type="button"
              role="radio"
              aria-checked={palette === item.value}
              aria-label={item.label}
              title={item.label}
              onClick={() => setPalette(item.value)}
              className={cn(
                'grid size-6.5 place-items-center rounded-full',
                palette === item.value && 'bg-fd-accent',
              )}
            >
              <span
                className="size-3 rounded-full"
                style={{ background: item.swatch, boxShadow: 'inset 0 0 0 1px rgb(255 255 255 / 0.3)' }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
