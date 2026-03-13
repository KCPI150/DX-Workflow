import type { PropsWithChildren } from 'react';
import clsx from 'clsx';

type SurfacePanelProps = PropsWithChildren<{
  className?: string;
}>;

export function SurfacePanel({ children, className }: SurfacePanelProps) {
  return (
    <section
      className={clsx(
        'surface-panel p-4',
        className,
      )}
    >
      {children}
    </section>
  );
}
