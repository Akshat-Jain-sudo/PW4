import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

interface CommonProps {
  variant?: 'default' | 'gold' | 'emerald';
  children: ReactNode;
  className?: string;
}

type ButtonVariantProps = CommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type AnchorVariantProps = CommonProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

export function RoyalButton({
  variant = 'default',
  children,
  className = '',
  ...rest
}: ButtonVariantProps | AnchorVariantProps) {
  const variantClass =
    variant === 'gold' ? 'is-gold' : variant === 'emerald' ? 'is-emerald' : '';
  const combined = `royal-button ${variantClass} ${className}`.trim();

  if ('href' in rest && rest.href) {
    return (
      <a className={combined} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      className={combined}
      {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {children}
    </button>
  );
}
