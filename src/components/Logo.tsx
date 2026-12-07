'use client';

import React from 'react';
import Image from 'next/image';

export interface LogoProps {
  className?: string;
  priority?: boolean;
  alt?: string;
}

export const Logo: React.FC<LogoProps> = ({
  className = 'h-8 sm:h-9 md:h-10',
  priority = false,
  alt = 'GigFolio',
}) => {
  return (
    <Image
      src="/logo/gigfolio-logo.png"
      alt={alt}
      width={696}
      height={380}
      priority={priority}
      className={`w-auto object-contain ${className}`}
    />
  );
};

export default Logo;
