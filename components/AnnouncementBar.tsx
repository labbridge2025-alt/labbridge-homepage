
"use client";

import { useEffect, useState } from "react";
import {
  SiteBanner,
  subscribeBanners,
  safeBannerLink,
} from "@/lib/banners";

export default function AnnouncementBar() {
  const [banners, setBanners] = useState<SiteBanner[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    return subscribeBanners(
      (items) => {
        setBanners(
          items.filter((item) => item.type === "top")
        );
        setIndex(0);
      },
      (error) => console.error(error)
    );
  }, []);

  useEffect(() => {
    if (banners.length <= 1) return;

    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % banners.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [banners.length]);

  if (banners.length === 0) return null;

  const banner = banners[index % banners.length];
  const link = safeBannerLink(banner.link);

  return (
    <div
      className="flex min-h-[36px] w-full items-center justify-center px-4 py-2 text-center text-xs font-medium leading-relaxed md:min-h-[34px] md:text-sm"
      style={{
        backgroundColor: banner.backgroundColor || "#000000",
        color: banner.textColor || "#ffffff",
      }}
    >
      {link ? (
        <a href={link} className="hover:underline">
          {banner.title} &nbsp; →
        </a>
      ) : (
        <span>{banner.title}</span>
      )}
    </div>
  );
}
