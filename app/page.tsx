import { redirect } from "next/navigation";

// 루트 경로(/) 접근 시 매출 페이지로 리다이렉트 (NAV-01: 매출 기본 진입)
export default function Home() {
  redirect("/sales");
}
