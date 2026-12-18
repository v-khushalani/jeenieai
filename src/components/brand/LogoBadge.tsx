import React from 'react';
import { cn } from '@/lib/utils';
import { BRAND_LOGO, BRAND } from '@/config/brand';

interface LogoBadgeProps {
  size?: number;
  className?: string;
  glow?: boolean;
  float?: boolean;
}

/** Small circular JEEnie brain-logo avatar used across headers, empty states and loaders. */
const LogoBadge: React.FC<LogoBadgeProps> = ({
  size = 40,
  className,
  glow = false,
  float = false,
}) => (
  <span
    className={cn('relative inline-flex shrink-0 items-center justify-center', className)}
    style={{ width: size, height: size }}
  >
    {glow && (
      <span className="absolute inset-0 rounded-full bg-primary/20 blur-lg animate-pulse" aria-hidden="true" />
    )}
    <img
      src={BRAND_LOGO}
      alt={`${BRAND.name} logo`}
      width={size}
      height={size}
      loading="lazy"
      className={cn(
        'relative h-full w-full rounded-full object-cover shadow-sm',
        float && 'animate-float'
      )}
    />
  </span>
);

export default LogoBadge;
