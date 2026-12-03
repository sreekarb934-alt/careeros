import React from 'react';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const PADDING_MAP = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  hover = false,
  padding = 'md',
  ...rest
}) => {
  return (
    <div
      className={`glass-panel rounded-2xl ${PADDING_MAP[padding]} ${
        hover ? 'glass-panel-hover' : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};
