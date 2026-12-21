"use client";

import GuideSlider from "@/components/GuideSlider";
import HomePortfolio from "@/components/HomePortfolio";
import HeroSlider from "@/components/HeroSlider";
import Image from "next/image";

export default function Home() {
  return (
    <>
      <main className="w-full">
        <HeroSlider />

        <GuideSlider />

        {/* SERVICE - PC/태블릿에서만 표시 */}
        <section className="hidden md:block bg-white px-5 py-24 sm:px-8 lg:px-20 lg:py-40">
          <div className="mx-auto max-w-7xl">
            <h2 className="mb-10 text-4xl font-bold lg:mb-20 lg:text-6xl">
              SERVICE
            </h2>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
              {["제형", "용기", "부자재", "원료", "임상", "인허가"].map(
                (item) => (
                  <div key={item} className="border p-6 lg:p-10">
                    <h3 className="mb-4 text-2xl font-bold lg:text-3xl">
                      {item}
                    </h3>

                    <p className="leading-relaxed text-gray-600">
                      화장품 제조에 필요한 항목을 상담합니다.
                    </p>
                  </div>
                )
              )}
            </div>
          </div>
        </section>

        {/* PROCESS - PC/태블릿에서만 표시 */}
        <section className="hidden bg-gray-50 px-5 py-24 sm:px-8 md:block lg:px-20 lg:py-40">
          <div className="mx-auto max-w-7xl">
            <h2 className="mb-10 text-4xl font-bold lg:mb-20 lg:text-6xl">
              PROCESS
            </h2>

            <div className="relative">
              <div className="absolute left-0 right-0 top-[150px] hidden h-px bg-gray-300 lg:block" />

              <div className="relative z-10 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-8">
                {[
                  {
                    num: "01",
                    title: "상담",
                    desc: "브랜드 컨셉 및 제품 방향 상담",
                    image: "/images/process/consult.png",
                  },
                  {
                    num: "02",
                    title: "샘플",
                    desc: "제형 테스트 및 샘플 제작",
                    image: "/images/process/sample.png",
                  },
                  {
                    num: "03",
                    title: "견적",
                    desc: "원가 및 생산 일정 안내",
                    image: "/images/process/estimate.png",
                  },
                  {
                    num: "04",
                    title: "생산",
                    desc: "제조 및 품질 관리 진행",
                    image: "/images/process/production.png",
                  },
                  {
                    num: "05",
                    title: "출고",
                    desc: "검수 후 안전하게 출고",
                    image: "/images/process/delivery.png",
                  },
                ].map((item) => (
                  <div key={item.num} className="group">
                    <div className="relative mb-6 overflow-hidden bg-gray-50">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="aspect-[5/7] w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    </div>

                    <div className="mb-3 flex items-center gap-3">
                      <span className="text-xl font-semibold text-gray-400">
                        {item.num}
                      </span>

                      <h3 className="text-2xl font-bold lg:text-3xl">
                        {item.title}
                      </h3>
                    </div>

                    <p className="leading-relaxed text-gray-500">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ABOUT LABBRIDGE */}
        <section className="bg-white px-5 py-16 sm:px-8 md:py-24 lg:px-20 lg:py-40">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-20">
            <div>
              <p className="mb-4 text-[14px] font-semibold tracking-wide text-gray-500 lg:mb-6 lg:text-2xl">
                ABOUT LABBRIDGE
              </p>

              <h2 className="mb-6 text-[32px] font-bold leading-[1.25] tracking-[-1px] lg:mb-10 lg:text-6xl">
                브랜드와 제조사를
                <br />
                연결하는 화장품 제조 플랫폼
              </h2>

              <p className="text-[16px] leading-[1.8] text-gray-600 lg:text-2xl">
                랩브릿지 LABBRIDGE는 화장품 소량생산부터 제형, 용기, 부자재,
                <br className="hidden lg:block" />
                화장품 제조에 필요한 과정을 한 번에 연결합니다.
              </p>
            </div>

            <div className="relative h-[320px] overflow-hidden rounded-2xl lg:h-[500px]">
              <Image
                src="/images/about/about.png"
                alt="About LabBridge"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </section>

        {/* PORTFOLIO */}
        <HomePortfolio />

        {/* CONTACT */}
        <section className="bg-black px-5 py-20 text-white sm:px-8 lg:px-20 lg:py-40">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 lg:flex-row lg:items-center lg:gap-0">
            <div>
              <p className="mb-4 text-lg lg:mb-6 lg:text-2xl">
                CONTACT US
              </p>

              <h2 className="text-3xl font-bold leading-tight lg:text-6xl">
                화장품 제조 상담이 필요하신가요?
              </h2>
            </div>

            <a
              href="https://pf.kakao.com/_DXxcxon"
              target="_blank"
              rel="noopener noreferrer"
              className="border border-white px-8 py-4 text-lg font-semibold lg:px-16 lg:py-8 lg:text-3xl"
            >
              문의하기
            </a>
          </div>
        </section>
      </main>
    </>
  );
}