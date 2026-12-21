
export default function Footer() {
  return (
    <footer className="bg-white text-neutral-800 border-t border-gray-200 px-5 md:px-20 py-10 md:py-14">
      <div className="max-w-7xl mx-auto">

        {/* 브랜드 로고 */}
        <h2 className="text-3xl font-bold tracking-tight text-black mb-7">
          LABBRIDGE
        </h2>

        {/* 회사 정보 */}
        <div className="text-[13px] leading-relaxed space-y-1 break-keep">

          <p className="font-semibold text-black mb-4">
            주식회사 스킨랩
          </p>

          <p>대표이사 : 김민혜</p>

          {/* 주소 */}
          <p>
            주소 : 인천광역시 연수구 컨벤시아대로 165{" "}
            <span className="block md:inline whitespace-nowrap">
              포스코타워-송도 26층 2666호
            </span>
          </p>

          <p>
            E-mail :{" "}
            <a
              href="mailto:skinlab@labbridge.co.kr"
              className="hover:underline"
            >
              skinlab@labbridge.co.kr
            </a>
          </p>

          {/* 사업자 정보 */}
          <div className="flex flex-wrap items-center gap-x-3">
            <p>사업자등록번호 : 633-88-03616</p>

            <a
              href="https://www.ftc.go.kr/bizCommPop.do?wrkr_no=6338803616"
              target="_blank"
              rel="noopener noreferrer"
              className="text-neutral-500 text-xs underline underline-offset-2 hover:text-black"
            >
              사업자정보조회
            </a>
          </div>

          <p>
            통신판매업신고번호 :{" "}
            <span className="whitespace-nowrap">
              제2026-인천연수구-2485호
            </span>
          </p>

          {/* 입금 계좌 */}
          <div className="pt-3 flex flex-col md:flex-row md:gap-x-5 gap-y-1">
            <p>
              입금계좌 : 신한은행{" "}
              <span className="whitespace-nowrap">
                140-016-563015
              </span>
            </p>

            <p>예금주 : (주)스킨랩</p>
          </div>

        </div>

        {/* 저작권 */}
        <div className="border-t border-gray-200 mt-7 pt-5">
          <p className="text-[11px] text-neutral-400">
            COPYRIGHT © {new Date().getFullYear()} LABBRIDGE.
            ALL RIGHTS RESERVED.
          </p>
        </div>

      </div>
    </footer>
  );
}
