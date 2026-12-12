import { forwardRef, type HTMLAttributes, type MouseEvent } from 'react';

/** Glass panel with a cursor-tracking spotlight border. */
export const Panel = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { spotlight?: boolean }>(
  ({ className = '', spotlight = true, onMouseMove, ...rest }, ref) => {
    const handleMove = (e: MouseEvent<HTMLDivElement>) => {
      const r = e.currentTarget.getBoundingClientRect();
      e.currentTarget.style.setProperty('--px', `${e.clientX - r.left}px`);
      e.currentTarget.style.setProperty('--py', `${e.clientY - r.top}px`);
      onMouseMove?.(e);
    };
    return <div ref={ref} onMouseMove={spotlight ? handleMove : onMouseMove} className={`panel ${spotlight ? 'spotlight' : ''} ${className}`} {...rest} />;
  },
);
Panel.displayName = 'Panel';

export function PanelLabel({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`label flex items-center gap-2 ${className}`}>{children}</div>;
}
