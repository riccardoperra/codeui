import type { ReactNode } from 'react';
import { ThemeAndPaletteSwitch } from './palette-switch';

type DemoPreviewProps = {
  children: ReactNode;
  className: string;
  width?: 'compact' | 'wide';
  backdrop?: 'contrast';
};

export function DemoPreview({ children, className, width, backdrop }: DemoPreviewProps) {
  return (
    <div className={`${className} not-prose my-6 rounded-2xl ${backdrop ? '' : 'bg-fd-card'}`} data-width={width} data-backdrop={backdrop}>
      {backdrop === 'contrast' && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-6 pt-5 text-sm text-fd-muted-foreground">
          Docs theme
          <ThemeAndPaletteSwitch />
        </div>
      )}
      {children}
    </div>
  );
}
