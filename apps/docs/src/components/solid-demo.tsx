import { DemoPreview } from './demo-preview';
import { useEffect, useRef, type RefObject } from 'react';

const ssr = import.meta.env.SSR ? await import('@codeui/docs-demos/server') : null;

/**
 * Server-renders the Solid demo `name` into the returned props, then hydrates it in the browser.
 * `onMount` runs once the demo is live, with its host element.
 */
export function useSolidDemo(name: string, onMount?: (host: HTMLElement) => void, renderId = name) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let dispose: (() => void) | undefined;
    let cancelled = false;
    // A run cleaned up before the import resolves must not mount: under StrictMode its late dispose
    // would empty the element the next run hydrated.
    import('@codeui/docs-demos/client')
      .then((m) => (cancelled ? undefined : m.mount(name, ref.current!, renderId)))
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
  }, [name, renderId]);
  return {
    hydration: <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: ssr?.hydrationScript() ?? '' }} />,
    host: {
      ref: ref as RefObject<HTMLDivElement>,
      'data-solid-demo': renderId,
      suppressHydrationWarning: true,
      dangerouslySetInnerHTML: { __html: ssr?.renderDemo(name, renderId) ?? '' },
    },
  };
}

const densities = ['compact', 'comfortable', 'touch'] as const;
type Density = (typeof densities)[number];

function DemoStage({ name, density }: { name: string; density?: Density }) {
  // Solid uses the render ID for hydration and for accessible control IDs.
  const demo = useSolidDemo(name, undefined, density ? `${name}-${density}` : name);
  return (
    <>
      {demo.hydration}
      <div {...demo.host} data-cui-density={density} className="solid-demo-stage" />
    </>
  );
}

/** `source="hidden"` stops remark-kit from printing the demo source under it. */
type SolidDemoProps = {
  name: string;
  density?: boolean | 'inline';
  backdrop?: 'contrast';
  source?: 'hidden';
  width?: 'wide';
};

export function SolidDemo({ name, width, backdrop, density }: SolidDemoProps) {
  return (
    <DemoPreview className="solid-demo-preview" width={width} backdrop={backdrop}>
      {density ? (
        <div className="density-comparison" data-layout={density === 'inline' ? 'inline' : undefined}>
          {densities.map(value => (
            <div className="density-example" role="group" aria-label={value} key={value}>
              <span>{value}</span>
              <DemoStage name={name} density={value} />
            </div>
          ))}
        </div>
      ) : <DemoStage name={name} />}
    </DemoPreview>
  );
}
