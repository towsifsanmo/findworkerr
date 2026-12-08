"use client";

import Image from "next/image";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
  type PanInfo,
} from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { CategoryItem } from "@/types";

const categoryImages = [
  "/assets/images/hero_craftsman.jpg",
  "/assets/images/worker_electrician.jpg",
  "/assets/images/worker_plumber.jpg",
];

const getCarouselConfig = (width: number) => {
  if (width < 640) {
    return {
      distanceDivisor: 120,
      velocityDivisor: 500,
      sensitivity: 180,
      xMultiplier: 90,
      yMultiplier: 20,
      rotationMultiplier: 8,
      scaleReduction: 0.06,
    };
  }
  if (width < 1024) {
    return {
      distanceDivisor: 160,
      velocityDivisor: 650,
      sensitivity: 220,
      xMultiplier: 130,
      yMultiplier: 30,
      rotationMultiplier: 10,
      scaleReduction: 0.09,
    };
  }
  return {
    distanceDivisor: 200,
    velocityDivisor: 800,
    sensitivity: 250,
    xMultiplier: 170,
    yMultiplier: 40,
    rotationMultiplier: 12,
    scaleReduction: 0.12,
  };
};

interface CategoryCarouselProps {
  categories: CategoryItem[];
  onSelect: (categoryName: string) => void;
}

export default function CategoryCarousel({ categories, onSelect }: CategoryCarouselProps) {
  const scrollProgress = useMotionValue(0);
  const startProgress = useRef(0);
  const [windowWidth, setWindowWidth] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const total = categories.length;
  const config = useMemo(() => getCarouselConfig(windowWidth), [windowWidth]);
  const currentIndex = activeIndex % total;

  useMotionValueEvent(scrollProgress, "change", (progress) => {
    const nextIndex = ((Math.round(progress) % total) + total) % total;
    setActiveIndex((currentIndex) =>
      currentIndex === nextIndex ? currentIndex : nextIndex,
    );
  });

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const distanceShift = -info.offset.x / config.distanceDivisor;
    const velocityShift = -info.velocity.x / config.velocityDivisor;
    const totalShift = Math.max(
      -3,
      Math.min(3, Math.round(distanceShift + velocityShift)),
    );

    animate(scrollProgress, Math.round(startProgress.current) + totalShift, {
      type: "spring",
      stiffness: 200,
      damping: 30,
      mass: 1,
    });
  };

  const moveBy = (amount: number) => {
    animate(scrollProgress, Math.round(scrollProgress.get()) + amount, {
      type: "spring",
      stiffness: 200,
      damping: 30,
      mass: 1,
    });
  };

  return (
    <div className="category-carousel">
      <div className="category-carousel-stage">
        <motion.div
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.08}
          onDragStart={() => {
            startProgress.current = scrollProgress.get();
          }}
          onDrag={(_, info) => {
            scrollProgress.set(scrollProgress.get() - info.delta.x / config.sensitivity);
          }}
          onDragEnd={handleDragEnd}
          className="category-carousel-drag-surface"
          aria-label="Drag to browse categories"
        />
        {categories.map((category, index) => (
          <CategoryCard
            key={category.id || category.slug || category.name}
            category={category}
            image={categoryImages[index % categoryImages.length]}
            index={index}
            total={total}
            progress={scrollProgress}
            config={config}
          />
        ))}
      </div>

      <div className="category-carousel-controls">
        <button
          type="button"
          className="category-carousel-arrow"
          aria-label="Previous category"
          onClick={() => moveBy(-1)}
        >
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
        <div className="category-carousel-current" aria-live="polite">
          <button type="button" onClick={() => onSelect(categories[currentIndex].name)}>
             {categories[currentIndex].name}
          </button>
        </div>
        <button
          type="button"
          className="category-carousel-arrow"
          aria-label="Next category"
          onClick={() => moveBy(1)}
        >
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

interface CategoryCardProps {
  category: CategoryItem;
  image: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
  config: ReturnType<typeof getCarouselConfig>;
}

function CategoryCard({ category, image, index, total, progress, config }: CategoryCardProps) {
  const offset = useTransform(progress, (value) => {
    let difference = (index - value) % total;
    if (difference > total / 2) difference -= total;
    if (difference < -total / 2) difference += total;
    return difference;
  });
  const opacity = useTransform(offset, (value) => {
    if (total === 1) return 1;
    return Math.max(0, 1 - Math.max(0, Math.abs(value) - (total / 2 - 0.5)) * 2);
  });

  return (
    <motion.div
      style={{
        x: useTransform(offset, (value) => value * config.xMultiplier),
        y: useTransform(offset, (value) =>
        Math.abs(value) < 0.05 ? 0 : Math.abs(value) * config.yMultiplier,
        ),
        rotate: useTransform(offset, (value) =>
        Math.abs(value) < 0.05 ? 0 : value * config.rotationMultiplier,
        ),
        scale: useTransform(
        offset,
        (value) => 1 - Math.abs(value) * config.scaleReduction,
        ),
        opacity,
        zIndex: useTransform(offset, (value) => Math.round(100 - Math.abs(value) * 10)),
      }}
      className="category-carousel-card"
      aria-hidden="true"
    >
      <Image
        src={image}
        alt=""
        fill
        sizes="(max-width: 640px) 190px, (max-width: 1024px) 230px, 260px"
        className="category-carousel-image"
        priority={index < 3}
      />
      <motion.div
        style={{
          opacity: useTransform(offset, [-2, -0.5, 0, 0.5, 2], [0.55, 0.2, 0, 0.2, 0.55]),
        }}
        className="category-carousel-shade"
      />
      {/* <div className="category-carousel-gradient" /> */}
      <div className="category-carousel-card-copy">
        <motion.p
          style={{ opacity: useTransform(offset, [-0.75, 0, 0.75], [0, 1, 0]) }}
          className="category-carousel-title text-white"
        >
          {category.name}
        </motion.p>
        <motion.p
          style={{ opacity: useTransform(offset, [-0.75, 0, 0.75], [0, 1, 0]) }}
          className="category-carousel-description text-white"
        >
          {category.description || "Find a trusted professional for your next project."}
        </motion.p>
      </div>
    </motion.div>
  );
}
