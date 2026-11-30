import TopHeader from "@/components/layout/top-header";
import Navbar from "@/components/layout/nav-bar";
import Footer from "@/components/layout/footer";
import { Suspense } from "react";

export default function WebsiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Suspense fallback={<div aria-hidden className="min-h-11 bg-[#1D2026] sm:min-h-12 md:min-h-14" />}>
        <TopHeader />
      </Suspense>
      <Navbar />

      <main className="flex-1">{children}</main>

      <Footer />
    </>
  );
}