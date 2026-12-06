"use client";

import Autoplay from "embla-carousel-autoplay";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Carousel,
  CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "./ui/carousel";

interface ImageCarouselProps extends React.ComponentProps<typeof Carousel> {
  images: string[];
  alt: string;
  autoplay?: boolean;
  autoplayDelay?: number;
  showControls?: boolean;
  showCounter?: boolean;
  emptyState?: React.ReactNode;
  renderImage?: (src: string, alt: string, index: number) => React.ReactNode;
}

export function ImageCarousel({
  images,
  alt,
  autoplay = true,
  autoplayDelay = 6000,
  showControls = true,
  showCounter = true,
  emptyState,
  renderImage,
  ...props
}: ImageCarouselProps) {
  const uniqueImages = useMemo(
    () => [
      ...new Set(
        images.filter(
          (image) => typeof image === "string" && image.trim().length > 0,
        ),
      ),
    ],
    [images],
  );

  const autoplayPlugin = useMemo(
    () =>
      Autoplay({
        delay: autoplayDelay,
        stopOnMouseEnter: true,
        stopOnInteraction: false,
      }),
    [autoplayDelay],
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [api, setApi] = useState<CarouselApi>();
  const [isHovered, setIsHovered] = useState(false);
  const [showIndicators, setShowIndicators] = useState(false);
  const hideTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showIndicatorsTemporarily = useCallback(() => {
    setShowIndicators(true);

    if (hideTimeout.current) clearTimeout(hideTimeout.current);

    hideTimeout.current = setTimeout(() => {
      setShowIndicators(false);
    }, 2000);
  }, []);

  useEffect(() => {
    return () => {
      if (hideTimeout.current) clearTimeout(hideTimeout.current);
    };
  }, []);

  useEffect(() => {
    if (!api) return;

    setActiveIndex(api.selectedScrollSnap());

    const updateIndex = () => {
      setActiveIndex(api.selectedScrollSnap());

      showIndicatorsTemporarily();
    };

    updateIndex();

    api.on("select", updateIndex);

    return () => {
      api.off("select", updateIndex);
    };
  }, [api, showIndicatorsTemporarily]);

  const hasMultipleImages = uniqueImages.length > 1;

  if (uniqueImages.length === 0)
    return (
      <div
        className={`group relative flex h-[260px] items-center justify-center overflow-hidden rounded-xl border bg-muted sm:h-[420px] ${props.className}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {emptyState ?? (
          <p className="text-sm text-muted-foreground">No images available</p>
        )}
      </div>
    );

  return (
    <div
      className="group relative h-[260px] overflow-hidden rounded-xl border bg-muted sm:h-[420px]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Carousel
        setApi={setApi}
        {...props}
        className="h-full w-full"
        opts={{ loop: hasMultipleImages, align: "start" }}
        plugins={autoplay && hasMultipleImages ? [autoplayPlugin] : []}
      >
        <CarouselContent className="ml-0 h-full">
          {uniqueImages.map((src, index) => {
            const imageAlt = `${alt} - Image ${index}`;
            return (
              <CarouselItem
                key={`${src}-${index}`}
                className="relative h-[260px] basis-full pl-0 sm:h-[420px]"
              >
                {renderImage ? (
                  renderImage(src, imageAlt, index)
                ) : (
                  <img
                    src={src}
                    alt={imageAlt}
                    loading={index === 0 ? "eager" : "lazy"}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                )}
              </CarouselItem>
            );
          })}
        </CarouselContent>

        {hasMultipleImages && (
          <>
            {showControls && (
              <>
                <CarouselPrevious className="left-4 opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-visible:opacity-100" />

                <CarouselNext className="right-4 opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-visible:opacity-100" />
              </>
            )}
            {showCounter && (
              <div
                className={`absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/50 px-3 py-2 backdrop-blur-sm transition-[opacity,transform] duration-300 ease-out ${
                  isHovered || showIndicators
                    ? "pointer-events-auto translate-y-0 opacity-100"
                    : "pointer-events-none translate-y-2 opacity-0"
                }`}
              >
                {uniqueImages.map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-label={`Go to image ${index + 1}`}
                    aria-current={activeIndex === index ? "true" : undefined}
                    onClick={() => api?.scrollTo(index)}
                    className={`size-2 rounded-full transition-all duration-200 ${
                      activeIndex === index
                        ? "w-5 bg-white"
                        : "bg-white/50 hover:bg-white/80"
                    }`}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </Carousel>
    </div>
  );
}
