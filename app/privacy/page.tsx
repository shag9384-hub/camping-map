import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import Breadcrumb from "@/components/Breadcrumb";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description: "캠핑찾기의 개인정보 처리 방침입니다. 별도 회원가입 없이 이용할 수 있으며 개인정보를 수집하지 않습니다.",
  alternates: { canonical: "/privacy" },
  robots: { index: false, follow: true },
};

export default function PrivacyPage() {
  return (
    <div className="wrap py-6 sm:py-8">
      <Breadcrumb items={[{ name: "홈", href: "/" }, { name: "개인정보처리방침" }]} />
      <h1 className="mt-3 text-[26px] font-extrabold text-deep-900 sm:text-[32px]">개인정보처리방침</h1>

      <div className="prose-ko mt-5 space-y-3 text-[15px]">
        <p>
          {SITE.name}는 공공데이터를 정리해 제공하는 정보 서비스로, 회원가입이나 로그인 없이 이용할 수 있습니다. 서비스는
          이용자의 이름, 전화번호, 이메일 등 개인정보를 직접 수집하지 않습니다.
        </p>

        <h2>1. 수집하는 정보</h2>
        <p>
          서비스 자체적으로 개인을 식별할 수 있는 정보를 수집·저장하지 않습니다. 검색어는 이용자의 브라우저 안에서만
          사용되며 서버로 전송되지 않습니다.
        </p>

        <h2>2. 쿠키와 광고</h2>
        <p>
          본 서비스는 구글 애드센스를 통해 광고를 게재할 수 있습니다. 구글 및 광고 파트너는 이용자의 관심에 맞는 광고를
          제공하기 위해 쿠키를 사용할 수 있으며, 이는 구글의 광고 정책에 따릅니다. 브라우저 설정에서 쿠키를 차단하거나
          맞춤 광고를 해제할 수 있습니다.
        </p>

        <h2>3. 제휴 링크</h2>
        <p>
          일부 페이지에는 쿠팡 파트너스 제휴 링크가 있습니다. 링크를 눌러 상품을 구매하면 쿠팡과 파트너스 약관에 따라
          수수료가 발생할 수 있으나, 이 과정에서 서비스가 이용자의 개인정보를 받아 보관하지는 않습니다.
        </p>

        <h2>4. 외부 링크</h2>
        <p>
          네이버지도, 카카오맵, 공공데이터포털 등 외부 사이트로 연결되는 링크가 있습니다. 외부 사이트의 개인정보 처리
          방침은 해당 사이트의 정책을 따릅니다.
        </p>

        <h2>5. 문의</h2>
        <p>
          서비스 운영과 관련한 문의는 {SITE.name} 운영자에게 전달해 주시기 바랍니다. 수집하는 개인정보가 없어 별도의
          개인정보 보호 책임자나 열람·정정 절차를 두지 않습니다.
        </p>

        <p className="text-[13px] text-ink-500">공고일: 2026년 12월 1일</p>
      </div>
    </div>
  );
}
