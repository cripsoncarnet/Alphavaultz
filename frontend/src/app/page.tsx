import { HeroSection } from "@/components/home/HeroSection";
import { TokenSearch } from "@/components/home/TokenSearch";

export default function Home() {
  return (
    <>
      <HeroSection />
      <div className="divider" />
      <TokenSearch />
    </>
  );
}
