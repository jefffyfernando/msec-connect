import type { CSSProperties } from 'react';
import './AnimatedInstitutionalLogo.css';

export type InstitutionalLogoSize = 'xs' | 'sm' | 'md' | 'lg' | 'fill';
export type InstitutionalLogoSurface = 'light' | 'dark';

export interface AnimatedInstitutionalLogoProps {
  src?: string;
  alt?: string;
  size?: InstitutionalLogoSize;
  surface?: InstitutionalLogoSurface;
  className?: string;
  imgClassName?: string;
  wrapperClassName?: string;
  disableEntrance?: boolean;
}

const DEFAULT_LOGO_SRC = '/mseclogo(1).png';

export function AnimatedInstitutionalLogo({
  src,
  alt = 'Meenakshi Sundararajan Engineering College Logo',
  size = 'lg',
  surface = 'light',
  className = '',
  imgClassName = '',
  wrapperClassName = '',
  disableEntrance = false,
}: AnimatedInstitutionalLogoProps) {
  const resolvedSrc = src && src.trim().length > 0 ? src : DEFAULT_LOGO_SRC;
  const isCustomAsset = resolvedSrc !== DEFAULT_LOGO_SRC;

  const logoStyle = {
    '--inst-logo-mask': `url("${resolvedSrc}")`,
  } as CSSProperties;

  const classes = [
    'institutional-logo',
    `institutional-logo--${size}`,
    `institutional-logo--${surface}`,
    isCustomAsset ? 'institutional-logo--custom' : '',
    disableEntrance ? 'institutional-logo--no-entrance' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const wrapperClasses = [
    'institutional-logo-wrapper',
    size === 'fill' ? 'institutional-logo-wrapper--fill' : '',
    wrapperClassName,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={wrapperClasses}>
      <div className={classes} style={logoStyle}>
        {surface === 'dark' && (
          <div className="institutional-logo-dark-backing" aria-hidden="true" />
        )}

        <div className="institutional-logo-border-aura" aria-hidden="true" />

        <img
          src={resolvedSrc}
          alt={alt}
          className={`institutional-logo-image ${imgClassName}`.trim()}
          draggable={false}
        />

        <div className="institutional-logo-shine" aria-hidden="true" />
        <div className="institutional-logo-emblem" aria-hidden="true" />
        <div className="institutional-logo-ribbon" aria-hidden="true" />
      </div>
    </div>
  );
}

export default AnimatedInstitutionalLogo;
