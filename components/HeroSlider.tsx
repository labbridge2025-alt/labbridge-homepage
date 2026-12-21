
"use client";

import { useEffect, useState, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { A11y } from "swiper/modules";
import { ChevronLeft, ChevronRight } from "lucide-react";

import {
  SiteBanner,
  subscribeBanners,
  safeBannerLink,
} from "@/lib/banners";

import "swiper/css";

const defaultBanner: SiteBanner = {
  id: "default",
  type: "main",
  mediaType: "image",
  title: "랩브릿지 화장품 제조",
  description: "",
  imageUrl: "/images/main-hero-new.png",
  mobileImageUrl: "/images/main-hero-mobile.png",
  videoUrl: "",
  mobileVideoUrl: "",
  link: "/estimate",
  buttonText: "",
  backgroundColor: "#ffffff",
  textColor: "#111111",
  order: 1,
  active: true,
  targetPage: "",
};

function BannerVideo({
  src,
  active,
  loop,
  poster,
  onEnded,
  onError,
}: {
  src: string;
  active: boolean;
  loop: boolean;
  poster?: string;
  onEnded: () => void;
  onError: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (active) {
      video.muted = true;
      video.currentTime = 0;

      video.play().catch((error) => {
        if (error.name !== "AbortError") {
          console.error("영상 재생 오류:", error);
          onError();
        }
      });
    } else {
      video.pause();
      video.currentTime = 0;
    }
  }, [active, src]);

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster || undefined}
      muted
      playsInline
      loop={loop}
      preload={active ? "auto" : "metadata"}
      onEnded={() => {
        if (active) onEnded();
      }}
      onError={() => {
        if (active) onError();
      }}
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}

export default function HeroSlider() {
  const [banners, setBanners] = useState<SiteBanner[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const swiperRef = useRef<SwiperType | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");

    const updateMobile = () => {
      setIsMobile(mediaQuery.matches);
    };

    updateMobile();

    mediaQuery.addEventListener("change", updateMobile);

    return () => {
      mediaQuery.removeEventListener("change", updateMobile);
    };
  }, []);

  useEffect(() => {
    return subscribeBanners(
      (items) => {
        setBanners(
          items.filter(
            (item) =>
              item.type === "main" &&
              (
                item.mediaType === "video"
                  ? item.videoUrl || item.mobileVideoUrl
                  : item.imageUrl
              )
          )
        );

        setActiveIndex(0);
        setVideoFailed(false);
      },
      (error) => console.error(error)
    );
  }, []);

  const slides = banners.length > 0
    ? banners
    : [defaultBanner];

  const multiple = slides.length > 1;

  const repeatedSlides = multiple
    ? [...slides, ...slides, ...slides]
    : slides;

  const currentBanner =
    slides[activeIndex] || slides[0];

  const currentIsVideo =
    currentBanner.mediaType === "video" &&
    Boolean(
      currentBanner.videoUrl ||
      currentBanner.mobileVideoUrl
    );

  // 이미지 배너는 5초 후 다음 배너로 이동
  // 영상 배너는 재생 종료 후 이동
  useEffect(() => {
    if (!multiple) return;

    if (currentIsVideo && !videoFailed) return;

    const timer = window.setTimeout(() => {
      swiperRef.current?.slideNext();
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [
    activeIndex,
    currentBanner.id,
    currentIsVideo,
    multiple,
    videoFailed,
  ]);

  return (
    <section className="relative w-full overflow-hidden bg-white pb-6 pt-3 md:pb-10 md:pt-5">

      <Swiper
        key={slides.map((item) => item.id).join("-")}
        modules={[A11y]}
        centeredSlides
        loop={multiple}
        speed={700}
        slidesPerView={1.08}
        spaceBetween={10}
        breakpoints={{
          768: {
            slidesPerView: 1.2,
            spaceBetween: 18,
          },
          1280: {
            slidesPerView: 1.28,
            spaceBetween: 24,
          },
        }}
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
        }}
        onSlideChange={(swiper) => {
          setActiveIndex(
            swiper.realIndex % slides.length
          );
          setVideoFailed(false);
        }}
        className="w-full"
      >
        {repeatedSlides.map((banner, index) => {
          const link = safeBannerLink(banner.link);

          const videoSrc = isMobile
            ? banner.mobileVideoUrl || banner.videoUrl
            : banner.videoUrl || banner.mobileVideoUrl;

          const isVideo =
            banner.mediaType === "video" &&
            Boolean(videoSrc);

          const bannerClass =
            "relative block w-full overflow-hidden rounded-xl md:rounded-2xl aspect-[5/6] md:aspect-[1920/860]";

          return (
            <SwiperSlide key={`${banner.id}-${index}`}>
              {({ isActive }) => {
                const content = (
                  <>
                    {isVideo && videoSrc ? (
                      <BannerVideo
                        src={videoSrc}
                        active={isActive}
                        loop={!multiple}
                        poster={
                          isMobile
                            ? banner.mobileImageUrl ||
                              banner.imageUrl
                            : banner.imageUrl
                        }
                        onEnded={() => {
                          if (multiple) {
                            swiperRef.current?.slideNext();
                          }
                        }}
                        onError={() => {
                          setVideoFailed(true);
                        }}
                      />
                    ) : (
                      <picture>
                        <source
                          media="(max-width: 767px)"
                          srcSet={
                            banner.mobileImageUrl ||
                            banner.imageUrl
                          }
                        />

                        <img
                          src={banner.imageUrl}
                          alt={banner.title}
                          loading={
                            index === 0 ? "eager" : "lazy"
                          }
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                      </picture>
                    )}

                    {(banner.description ||
                      banner.buttonText) && (
                      <div
                        className="absolute inset-0 flex flex-col items-start justify-center p-6 md:p-14 lg:p-20"
                        style={{
                          color:
                            banner.textColor || "#111111",
                        }}
                      >
                        <h2 className="max-w-[80%] whitespace-pre-line text-2xl font-bold leading-tight md:text-4xl xl:text-5xl">
                          {banner.title}
                        </h2>

                        {banner.description && (
                          <p className="mt-4 max-w-[80%] whitespace-pre-line text-sm md:text-lg">
                            {banner.description}
                          </p>
                        )}

                        {banner.buttonText && link && (
                          <span className="mt-6 rounded-full bg-black px-6 py-3 text-sm font-semibold text-white md:px-8 md:py-4">
                            {banner.buttonText} &nbsp; →
                          </span>
                        )}
                      </div>
                    )}
                  </>
                );

                return link ? (
                  <a
                    href={link}
                    className={bannerClass}
                    style={{
                      backgroundColor:
                        banner.backgroundColor,
                    }}
                  >
                    {content}
                  </a>
                ) : (
                  <div
                    className={bannerClass}
                    style={{
                      backgroundColor:
                        banner.backgroundColor,
                    }}
                  >
                    {content}
                  </div>
                );
              }}
            </SwiperSlide>
          );
        })}
      </Swiper>

      {multiple && (
        <>
          <button
            type="button"
            aria-label="이전 배너"
            onClick={() =>
              swiperRef.current?.slidePrev()
            }
            className="absolute left-[8%] top-[45%] z-10 hidden -translate-y-1/2 items-center justify-center rounded-full bg-white p-3 text-black shadow-md transition hover:bg-gray-100 md:flex lg:left-[9.5%]"
          >
            <ChevronLeft size={24} strokeWidth={1.5} />
          </button>

          <button
            type="button"
            aria-label="다음 배너"
            onClick={() =>
              swiperRef.current?.slideNext()
            }
            className="absolute right-[8%] top-[45%] z-10 hidden -translate-y-1/2 items-center justify-center rounded-full bg-white p-3 text-black shadow-md transition hover:bg-gray-100 md:flex lg:right-[9.5%]"
          >
            <ChevronRight size={24} strokeWidth={1.5} />
          </button>

          <div className="mt-4 flex items-center justify-center gap-4 text-sm font-medium text-gray-700">
            <button
              type="button"
              aria-label="이전 배너"
              onClick={() =>
                swiperRef.current?.slidePrev()
              }
            >
              <ChevronLeft size={18} />
            </button>

            <span>
              {activeIndex + 1} / {slides.length}
            </span>

            <button
              type="button"
              aria-label="다음 배너"
              onClick={() =>
                swiperRef.current?.slideNext()
              }
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </>
      )}
    </section>
  );
}
