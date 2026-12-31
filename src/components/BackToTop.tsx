'use client';

import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export const BackToTop: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 400);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!isVisible) return null;

  return (
    <Button
      variant="primary"
      size="icon"
      className="fixed bottom-6 right-6 z-40 shadow-md animate-fade-in"
      id="back-to-top-btn"
      aria-label="Scroll back to top"
      onClick={scrollToTop}
      icon={<ArrowUp className="w-4 h-4" />}
    />
  );
};
