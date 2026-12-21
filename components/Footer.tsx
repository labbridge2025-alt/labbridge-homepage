
export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 px-6 md:px-20 py-12">
      <div className="max-w-7xl mx-auto">

        {/* 브랜드 로고 */}
        <h2 className="text-3xl font-bold text-white mb-8">
          LABBRIDGE
        </h2>

        {/* 회사 정보 */}
        <div className="text-sm leading-7">

          <p className="font-semibold text-white mb-3">
            주식회사 스킨랩
          </p>

          <p>대표이사 : 김민혜</p>

          <p>
            주소 : 인천광역시 연수구 컨벤시아대로 165,
            포스코타워-송도 26층 2666호
          </p>

          <div className="flex flex-wrap gap-x-6">
            <p>
              E-mail :{" "}
              <a
                href="mailto:skinlab@labbridge.co.kr"
                className="hover:text-white"
              >
                skinlab@labbridge.co.kr
              </a>
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6">
            <p>
              사업자등록번호 : 633-88-03616
              <a
                href="https://www.ftc.go.kr/bizCommPop.do?wrkr_no=6338803616"
                target="_blank"
                rel="noopener noreferrer"
                className="ml-3 text-gray-400 hover:text-white underline"
              >
                [사업자정보조회]
              </a>
            </p>

            <p>
              통신판매업신고번호 : 제2026-인천연수구-2485호
            </p>
          </div>

          {/* 입금 계좌 */}
          <div className="flex flex-wrap gap-x-6">
            <p>입금계좌 : 신한은행 140-016-563015</p>
            <p>예금주 : (주)스킨랩</p>
          </div>

        </div>

        {/* 하단 저작권 */}
        <div className="border-t border-gray-700 mt-8 pt-6">
          <p className="text-xs text-gray-500">
            COPYRIGHT © {new Date().getFullYear()} LABBRIDGE.
            ALL RIGHTS RESERVED.
          </p>
        </div>

      </div>
    </footer>
  );
}