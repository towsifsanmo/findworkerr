'use client';

import React from 'react';
import Link from 'next/link';

export type ButtonVariant =
  | 'primary'
  | 'outline'
  | 'secondary'
  | 'ghost'
  | 'danger'
  | 'danger-outline';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'icon' | 'icon-sm';

export interface ButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  href?: string;
  target?: string;
  rel?: string;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
  fullWidth?: boolean;
  children?: React.ReactNode;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#504CFF] text-white border border-solid border-[#504CFF] hover:bg-[#403BEE] hover:border-[#403BEE] active:bg-[#322DC8] active:border-[#322DC8]',
  outline:
    'bg-white text-slate-800 border border-solid border-slate-200 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-950 active:bg-slate-100',
  secondary:
    'bg-slate-100 text-slate-800 border border-solid border-slate-200 hover:bg-slate-200 hover:text-slate-950 active:bg-slate-300/70',
  ghost:
    'bg-transparent text-slate-700 border border-solid border-transparent hover:bg-slate-100 hover:text-slate-950 active:bg-slate-200/70',
  danger:
    'bg-red-600 text-white border border-solid border-red-600 hover:bg-red-700 hover:border-red-700 active:bg-red-800',
  'danger-outline':
    'bg-white text-red-600 border border-solid border-red-200 hover:bg-red-50 hover:border-red-300 hover:text-red-700',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: 'text-[11px] px-2.5 py-1.5',
  sm: 'text-xs px-3.5 py-2',
  md: 'text-sm px-5 py-2.5',
  lg: 'text-sm sm:text-[15px] px-6 py-3',
  icon: 'w-9 h-9 p-0',
  'icon-sm': 'w-8 h-8 p-0',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  href,
  target,
  rel,
  icon,
  iconPosition = 'right',
  loading = false,
  fullWidth = false,
  disabled,
  children,
  className = '',
  type = 'button',
  onClick,
  id,
  title,
  'aria-label': ariaLabel,
  'aria-expanded': ariaExpanded,
  'aria-controls': ariaControls,
  ...props
}) => {
  const baseClasses =
    'gf-btn inline-flex items-center justify-center gap-2 font-medium font-sans rounded-none transition-colors duration-150 select-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap leading-none';

  const combinedClass = [
    baseClasses,
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
    SIZE_CLASSES[size] || SIZE_CLASSES.md,
    fullWidth ? 'w-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {loading && (
        <span className="animate-spin inline-flex shrink-0" aria-hidden="true">
          <svg
            className="w-3.5 h-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <circle
              cx="12"
              cy="12"
              r="10"
              strokeDasharray="32"
              strokeDashoffset="12"
              strokeLinecap="round"
            />
          </svg>
        </span>
      )}
      {!loading && icon && iconPosition === 'left' && (
        <span className="inline-flex shrink-0">{icon}</span>
      )}
      {children !== undefined && children !== null && <span>{children}</span>}
      {!loading && icon && iconPosition === 'right' && (
        <span className="inline-flex shrink-0">{icon}</span>
      )}
    </>
  );

  if (href) {
    const isExternalOrHash =
      href.startsWith('http://') ||
      href.startsWith('https://') ||
      href.startsWith('#') ||
      target === '_blank';

    if (isExternalOrHash) {
      return (
        <a
          href={href}
          id={id}
          title={title}
          target={target}
          rel={rel || (target === '_blank' ? 'noopener noreferrer' : undefined)}
          aria-label={ariaLabel}
          onClick={onClick}
          className={combinedClass}
        >
          {content}
        </a>
      );
    }

    return (
      <Link
        href={href}
        id={id}
        title={title}
        target={target}
        rel={rel}
        aria-label={ariaLabel}
        onClick={onClick}
        className={combinedClass}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      id={id}
      type={type}
      title={title}
      aria-label={ariaLabel}
      aria-expanded={ariaExpanded}
      aria-controls={ariaControls}
      className={combinedClass}
      disabled={disabled || loading}
      onClick={onClick}
      {...props}
    >
      {content}
    </button>
  );
};

export default Button;
