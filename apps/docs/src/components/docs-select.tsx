import { ChevronDown } from 'lucide-react';
import type { ComponentProps } from 'react';

/** Single-choice docs controls keep the native picker and keyboard navigation. */
export function DocsSelect(props: Omit<ComponentProps<'select'>, 'multiple' | 'size'>) {
  return (
    <span className="docs-select">
      <select {...props} />
      <ChevronDown aria-hidden="true" />
    </span>
  );
}
