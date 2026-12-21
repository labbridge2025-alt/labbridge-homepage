
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

export type BannerType = "top" | "main" | "detail";

export type SiteBanner = {
  id: string;
  type: BannerType;
  title: string;
  description: string;
  imageUrl: string;
  mobileImageUrl: string;
  link: string;
  buttonText: string;
  backgroundColor: string;
  textColor: string;
  order: number;
  active: boolean;
  targetPage: string;
};

export const BANNER_COLLECTION = "siteBanners";

export function safeBannerLink(link: string) {
  if (!link) return "";
  if (link.startsWith("/") && !link.startsWith("//") && !link.includes("\\")) {
    return link;
  }
  try {
    const url = new URL(link);
    return ["https:", "http:"].includes(url.protocol)
      ? url.href
      : "";
  } catch {
    return "";
  }
}

export function subscribeBanners(
  callback: (items: SiteBanner[]) => void,
  onError?: (error: Error) => void
) {
  const q = query(
    collection(db, BANNER_COLLECTION),
    where("active", "==", true)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((item) => ({
          ...item.data(),
          id: item.id,
        })) as SiteBanner[];

      callback(
        items.sort((a, b) => a.order - b.order)
      );
    },
    (error) => onError?.(error)
  );
}

export function subscribeAdminBanners(
  callback: (items: SiteBanner[]) => void,
  onError?: (error: Error) => void
) {
  return onSnapshot(
    query(
      collection(db, BANNER_COLLECTION),
      orderBy("order", "asc")
    ),
    (snapshot) => {
      callback(
        snapshot.docs.map((item) => ({
          ...item.data(),
          id: item.id,
        })) as SiteBanner[]
      );
    },
    (error) => onError?.(error)
  );
}
