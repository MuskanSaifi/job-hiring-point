import { Suspense } from "react";
import { HomeData } from "@/components/home/HomeData";
import { HomeView } from "@/components/home/HomeView";

export const revalidate = 60;

export default function HomePage() {
  return (
    <Suspense
      fallback={<HomeView categories={[]} popularJobs={[]} companies={[]} />}
    >
      <HomeData />
    </Suspense>
  );
}
