"use client";

import { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import {
  ref,
  uploadBytes,
  getDownloadURL,
} from "firebase/storage";
import { db, storage, auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import {
  SiteBanner,
  BannerType,
  BANNER_COLLECTION,
  subscribeAdminBanners,
  safeBannerLink,
} from "@/lib/banners";

type MediaKind = "image" | "video";
type MediaBanner = SiteBanner & { mediaType?: MediaKind; videoUrl?: string; mobileVideoUrl?: string };

const initialForm = {
  mediaType: "image" as MediaKind,
  videoUrl: "",
  mobileVideoUrl: "",
  title: "",
  description: "",
  imageUrl: "",
  mobileImageUrl: "",
  link: "",
  buttonText: "",
  backgroundColor: "#000000",
  textColor: "#ffffff",
  order: 1,
  active: true,
  targetPage: "/products",
};

const tabs: { value: BannerType; label: string }[] = [
  { value: "top", label: "상단 띠 배너" },
  { value: "main", label: "메인 슬라이드 배너" },
  { value: "detail", label: "상세페이지 배너" },
];

export default function AdminBannersPage() {
  const [type, setType] = useState<BannerType>("main");
  const [items, setItems] = useState<SiteBanner[]>([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pcFile, setPcFile] = useState<File | null>(null);
  const [mobileFile, setMobileFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fileKey, setFileKey] = useState(0);

  useEffect(() => {
    let unsubscribeBanners: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      unsubscribeBanners?.();
      unsubscribeBanners = undefined;
      setItems([]);

      if (!user) {
        setError("관리자 로그인이 필요합니다.");
        return;
      }

      console.log("현재 로그인 UID:", user.uid);
      setError("");
      unsubscribeBanners = subscribeAdminBanners(
        (items) => {
          setItems(items);
          setError("");
        },
        (err) => {
          console.error("배너 조회 오류:", err);
          setError(err.message);
        }
      );
    });

    return () => {
      unsubscribeAuth();
      unsubscribeBanners?.();
    };
  }, []);

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setPcFile(null);
    setMobileFile(null);
    setFileKey((v) => v + 1);
  };

  const uploadMedia = async (file: File, kind: MediaKind) => {
    const allowed = kind === "video" ? ["video/mp4", "video/webm"] : ["image/jpeg", "image/png", "image/webp"];
    const max = kind === "video" ? 50 : 10;
    if (!allowed.includes(file.type)) throw new Error("지원하지 않는 파일 형식입니다.");
    if (file.size > max * 1024 * 1024) throw new Error(`파일은 ${max}MB 이하로 등록해주세요.`);
    const storageRef = ref(storage, `siteBanners/${crypto.randomUUID()}-${file.name}`);
    await uploadBytes(storageRef, file, { contentType: file.type });
    return getDownloadURL(storageRef);
  };

  const handleSave = async () => {
    if (!form.title.trim()) {
      alert("배너 제목을 입력해주세요.");
      return;
    }

    if (form.link && !safeBannerLink(form.link)) {
      alert("올바른 이동 링크를 입력해주세요.");
      return;
    }

    if (!Number.isInteger(form.order) || form.order < 1) {
      alert("노출 순서는 1 이상의 정수로 입력해주세요.");
      return;
    }

    const isVideo = type === "main" && form.mediaType === "video";
    if (type !== "top" && !pcFile && !(isVideo ? form.videoUrl : form.imageUrl)) {
      alert("PC 배너 파일을 등록해주세요.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const kind: MediaKind = isVideo ? "video" : "image";
      const pcUrl = pcFile ? await uploadMedia(pcFile, kind) : (isVideo ? form.videoUrl : form.imageUrl);
      const mobileUrl = mobileFile ? await uploadMedia(mobileFile, kind) : (isVideo ? form.mobileVideoUrl : form.mobileImageUrl);
      const data = {
        ...form,
        type,
        mediaType: kind,
        imageUrl: isVideo ? form.imageUrl : pcUrl,
        mobileImageUrl: isVideo ? form.mobileImageUrl : mobileUrl,
        videoUrl: isVideo ? pcUrl : form.videoUrl,
        mobileVideoUrl: isVideo ? mobileUrl : form.mobileVideoUrl,
        updatedAt: serverTimestamp(),
      };

      if (editingId) {
        await updateDoc(
          doc(db, BANNER_COLLECTION, editingId),
          data
        );
      } else {
        await addDoc(
          collection(db, BANNER_COLLECTION),
          {
            ...data,
            createdAt: serverTimestamp(),
          }
        );
      }

      resetForm();
      alert("저장되었습니다.");
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : "저장 중 오류가 발생했습니다."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item: MediaBanner) => {
    setEditingId(item.id);
    setType(item.type);
    setForm({
      mediaType: item.mediaType === "video" && item.type === "main" ? "video" : "image",
      videoUrl: item.videoUrl || "",
      mobileVideoUrl: item.mobileVideoUrl || "",
      title: item.title || "",
      description: item.description || "",
      imageUrl: item.imageUrl || "",
      mobileImageUrl: item.mobileImageUrl || "",
      link: item.link || "",
      buttonText: item.buttonText || "",
      backgroundColor: item.backgroundColor || "#000000",
      textColor: item.textColor || "#ffffff",
      order: item.order || 1,
      active: item.active,
      targetPage: item.targetPage || "/products",
    });
    setPcFile(null);
    setMobileFile(null);
    setFileKey((v) => v + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("배너를 삭제하시겠습니까?")) return;

    try {
      await deleteDoc(doc(db, BANNER_COLLECTION, id));
      if (editingId === id) resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "삭제 실패");
    }
  };

  const toggleActive = async (item: SiteBanner) => {
    try {
      await updateDoc(
        doc(db, BANNER_COLLECTION, item.id),
        {
          active: !item.active,
          updatedAt: serverTimestamp(),
        }
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "변경 실패");
    }
  };

  const inputClass =
    "w-full rounded-xl border px-4 py-3";

  return (
    <div className="max-w-6xl">
      <h1 className="mb-3 text-4xl font-bold">
        홈페이지 배너 관리
      </h1>

      <p className="mb-8 text-gray-500">
        상단 띠 배너, 메인 배너 및 상세페이지 배너를 관리합니다.
      </p>

      <div className="mb-8 flex flex-wrap gap-3">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            disabled={loading}
            onClick={() => {
              resetForm();
              setType(tab.value);
            }}
            className={`rounded-xl px-6 py-3 font-semibold ${
              type === tab.value
                ? "bg-black text-white"
                : "border bg-white text-gray-600"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-5 rounded-xl bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      <fieldset
        disabled={loading}
        className="mb-10 space-y-6 rounded-2xl border bg-white p-8"
      >
        <h2 className="text-2xl font-bold">
          {editingId ? "배너 수정" : "새 배너 등록"}
        </h2>

        <div>
          <label className="mb-2 block font-semibold">
            {type === "top" ? "띠 배너 문구" : "배너 제목"}
          </label>
          <input
            className={inputClass}
            value={form.title}
            onChange={(e) =>
              setForm({ ...form, title: e.target.value })
            }
            placeholder="배너 제목을 입력하세요."
          />
        </div>

        {type !== "top" && (
          <>
            <div>
              <label className="mb-2 block font-semibold">
                배너 설명
              </label>
              <textarea
                className={inputClass}
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({
                    ...form,
                    description: e.target.value,
                  })
                }
              />
            </div>

            {type === "main" && (
              <div>
                <label className="mb-2 block font-semibold">배너 유형</label>
                <select className={inputClass} value={form.mediaType} onChange={(e) => {
                  setForm({ ...form, mediaType: e.target.value as MediaKind });
                  setPcFile(null); setMobileFile(null); setFileKey(v => v + 1);
                }}>
                  <option value="image">이미지 배너</option>
                  <option value="video">동영상 배너</option>
                </select>
              </div>
            )}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-xl border p-5">
                <label className="mb-3 block font-bold">
                  PC 배너 {form.mediaType === "video" ? "동영상" : "이미지"}
                </label>
                <p className="mb-4 text-sm text-gray-500">
                  메인 권장: 1920 × 860px
                </p>

                {form.mediaType === "video" ? (form.videoUrl && <video src={form.videoUrl} controls muted playsInline className="mb-4 w-full rounded-lg" />) : (form.imageUrl && (
                  <img
                    src={form.imageUrl}
                    alt="기존 PC 배너"
                    className="mb-4 w-full rounded-lg"
                  />
                ))}

                <input
                  key={`pc-${fileKey}`}
                  type="file"
                  accept={form.mediaType === "video" ? "video/mp4,video/webm" : "image/png,image/jpeg,image/webp"}
                  onChange={(e) =>
                    setPcFile(e.target.files?.[0] || null)
                  }
                />
              </div>

              <div className="rounded-xl border p-5">
                <label className="mb-3 block font-bold">
                  모바일 배너 {form.mediaType === "video" ? "동영상" : "이미지"}
                </label>
                <p className="mb-4 text-sm text-gray-500">
                  메인 권장: 750 × 900px
                </p>

                {form.mediaType === "video" ? (form.mobileVideoUrl && <video src={form.mobileVideoUrl} controls muted playsInline className="mb-4 w-full rounded-lg" />) : (form.mobileImageUrl && (
                  <img
                    src={form.mobileImageUrl}
                    alt="기존 모바일 배너"
                    className="mb-4 max-h-64 rounded-lg"
                  />
                ))}

                <input
                  key={`mobile-${fileKey}`}
                  type="file"
                  accept={form.mediaType === "video" ? "video/mp4,video/webm" : "image/png,image/jpeg,image/webp"}
                  onChange={(e) =>
                    setMobileFile(e.target.files?.[0] || null)
                  }
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                버튼 문구 (선택)
              </label>
              <input
                className={inputClass}
                value={form.buttonText}
                placeholder="예: 제조 문의하기"
                onChange={(e) =>
                  setForm({
                    ...form,
                    buttonText: e.target.value,
                  })
                }
              />
            </div>
          </>
        )}

        {type === "detail" && (
          <div>
            <label className="mb-2 block font-semibold">
              노출 페이지
            </label>
            <select
              className={inputClass}
              value={form.targetPage}
              onChange={(e) =>
                setForm({
                  ...form,
                  targetPage: e.target.value,
                })
              }
            >
              <option value="all">전체 대상 페이지</option>
              <option value="/products">제형 페이지</option>
              <option value="/containers">용기 페이지</option>
              <option value="/packages">패키지 페이지</option>
              <option value="/portfolio">포트폴리오</option>
              <option value="/boards">LAB MEMBERS</option>
            </select>
          </div>
        )}

        <div>
          <label className="mb-2 block font-semibold">
            이동 링크
          </label>
          <input
            className={inputClass}
            value={form.link}
            placeholder="예: /estimate"
            onChange={(e) =>
              setForm({ ...form, link: e.target.value })
            }
          />
        </div>

        <div className="flex flex-wrap gap-8">
          <div>
            <label className="mb-2 block font-semibold">
              배경색
            </label>
            <input
              type="color"
              value={form.backgroundColor}
              onChange={(e) =>
                setForm({
                  ...form,
                  backgroundColor: e.target.value,
                })
              }
              className="h-12 w-24 cursor-pointer"
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold">
              글자색
            </label>
            <input
              type="color"
              value={form.textColor}
              onChange={(e) =>
                setForm({
                  ...form,
                  textColor: e.target.value,
                })
              }
              className="h-12 w-24 cursor-pointer"
            />
          </div>
        </div>

        {type === "top" && (
          <div>
            <p className="mb-2 font-semibold">미리보기</p>
            <div
              style={{
                backgroundColor: form.backgroundColor,
                color: form.textColor,
              }}
              className="rounded-lg px-4 py-3 text-center text-sm"
            >
              {form.title || "상단 띠 배너 문구"}
              {form.link && " →"}
            </div>
          </div>
        )}

        <div>
          <label className="mb-2 block font-semibold">
            노출 순서
          </label>
          <input
            type="number"
            min={1}
            className={inputClass}
            value={form.order}
            onChange={(e) =>
              setForm({
                ...form,
                order: Number(e.target.value),
              })
            }
          />
        </div>

        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) =>
              setForm({
                ...form,
                active: e.target.checked,
              })
            }
            className="h-5 w-5"
          />
          홈페이지에 노출
        </label>

        <div className="flex gap-3">
          <button
            onClick={handleSave}
            disabled={loading}
            className="rounded-xl bg-black px-8 py-4 font-bold text-white disabled:bg-gray-400"
          >
            {loading
              ? "저장 중..."
              : editingId
              ? "수정 저장"
              : "배너 등록"}
          </button>

          {editingId && (
            <button
              onClick={resetForm}
              className="rounded-xl border px-8 py-4"
            >
              취소
            </button>
          )}
        </div>
      </fieldset>

      <h2 className="mb-5 text-2xl font-bold">
        등록된 배너
      </h2>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {items
          .filter((item) => item.type === type)
          .map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border bg-white p-5"
            >
              {type === "top" ? (
                <div
                  style={{
                    backgroundColor: item.backgroundColor,
                    color: item.textColor,
                  }}
                  className="mb-4 rounded-lg p-4 text-center"
                >
                  {item.title}
                </div>
              ) : item.mediaType === "video" && item.videoUrl ? (
                <video src={item.videoUrl} controls muted playsInline className="mb-4 aspect-video w-full rounded-xl object-cover" />
              ) : (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="mb-4 aspect-video w-full rounded-xl object-cover"
                />
              )}

              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-lg font-bold">
                  {item.title}
                </h3>
                <span
                  className={`rounded-full px-3 py-1 text-xs ${
                    item.active
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {item.active ? "노출 중" : "숨김"}
                </span>
              </div>

              <p className="text-sm text-gray-500">
                노출 순서: {item.order}
              </p>

              {type === "detail" && (
                <p className="text-sm text-gray-500">
                  노출 위치: {item.targetPage}
                </p>
              )}

              <div className="mt-5 grid grid-cols-3 gap-2">
                <button
                  disabled={loading}
                  onClick={() => handleEdit(item)}
                  className="rounded-lg border py-2"
                >
                  수정
                </button>

                <button
                  disabled={loading}
                  onClick={() => toggleActive(item)}
                  className="rounded-lg border py-2"
                >
                  {item.active ? "숨기기" : "노출하기"}
                </button>

                <button
                  disabled={loading}
                  onClick={() => handleDelete(item.id)}
                  className="rounded-lg border py-2 text-red-500"
                >
                  삭제
                </button>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
