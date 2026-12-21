import { DemoPreview } from './demo-preview';
import { useEffect, useId, useRef, useState, type RefObject } from 'react';

const ssr = import.meta.env.SSR ? await import('@codeui/docs-demos/server') : null;

/**
 * Server-renders the Solid demo `name` into the returned props, then hydrates it in the browser.
 * `onMount` runs once the demo is live, with its host element.
 */
export function useSolidDemo(name: string, onMount?: (host: HTMLElement) => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let dispose: (() => void) | undefined;
    let cancelled = false;
    // A run cleaned up before the import resolves must not mount: under StrictMode its late dispose
    // would empty the element the next run hydrated.
    import('@codeui/docs-demos/client')
      .then((m) => (cancelled ? undefined : m.mount(name, ref.current!)))
      .then((d) => {
        if (!d) return;
        if (cancelled) return d();
        dispose = d;
        onMount?.(ref.current!);
      });
    return () => {
      cancelled = true;
      dispose?.();
    };
    // onMount is read once, on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name]);
  return {
    hydration: <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: ssr?.hydrationScript() ?? '' }} />,
    host: {
      ref: ref as RefObject<HTMLDivElement>,
      'data-solid-demo': name,
      suppressHydrationWarning: true,
      dangerouslySetInnerHTML: { __html: ssr?.renderDemo(name) ?? '' },
    },
  };
}

const densities = ['compact', 'comfortable', 'touch'] as const;
type Density = (typeof densities)[number];

function DemoDensity({ host }: { host: RefObject<HTMLDivElement | null> }) {
  const name = useId();
  const [density, setDensity] = useState<Density>('comfortable');

  useEffect(() => {
    const stage = host.current!;
    const scale = Number(getComputedStyle(stage).getPropertyValue('--cui-density'));
    setDensity(scale === 1.125 ? 'touch' : scale === 0.875 ? 'compact' : 'comfortable');
  }, [host]);

  return (
    <div className="demo-density">
      <span id={name}>Demo density</span>
      <div role="radiogroup" aria-labelledby={name}>
        {densities.map(value => (
          <label key={value}>
            <input
              type="radio"
              name={name}
              value={value}
              checked={density === value}
              onChange={() => {
                host.current!.dataset.cuiDensity = value;
                setDensity(value);
              }}
            />
            {value}
          </label>
        ))}
      </div>
      <a href="/docs/foundations/typography-and-spacing#density">
        <code>{`data-cui-density="${density}"`}</code>
      </a>
    </div>
  );
}

/** `source="hidden"` stops remark-kit from printing the demo source under it. */
type SolidDemoProps = {
  name: string;
  density?: boolean;
  backdrop?: 'contrast';
  source?: 'hidden';
  width?: 'wide';
};

export function SolidDemo({ name, width, backdrop, density }: SolidDemoProps) {
  const demo = useSolidDemo(name);
  return (
    <DemoPreview className="solid-demo-preview" width={width} backdrop={backdrop}>
      {density && <DemoDensity key={name} host={demo.host.ref} />}
      {demo.hydration}
      <div key={name} {...demo.host} data-density-demo={density || undefined} className="solid-demo-stage" />
    </DemoPreview>
  );
}
