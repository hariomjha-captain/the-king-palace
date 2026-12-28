import AtmosphericOverlays from "@/components/AtmosphericOverlays";
import CustomCursor from "@/components/CustomCursor";
import FrameSequenceCanvas from "@/components/FrameSequenceCanvas";
import HeroOverlay from "@/components/HeroOverlay";
import InteriorOverlays from "@/components/InteriorOverlays";
import PlaceDetailsSection from "@/components/PlaceDetailsSection";
import ProgressNav from "@/components/ProgressNav";

const TOTAL_FRAMES = 384;
const SCROLL_DISTANCE = TOTAL_FRAMES * 12;

export default function Home() {
  return (
    <main className="relative w-full bg-black">
      <HeroOverlay />
      <AtmosphericOverlays />
      <InteriorOverlays
        totalFrames={TOTAL_FRAMES}
        scrollDistance={SCROLL_DISTANCE}
      />
      <ProgressNav
        totalFrames={TOTAL_FRAMES}
        scrollDistance={SCROLL_DISTANCE}
      />
      <CustomCursor />
      <FrameSequenceCanvas
        totalFrames={TOTAL_FRAMES}
        preloadCount={150}
        scrollDistance={SCROLL_DISTANCE}
      />
      <PlaceDetailsSection />
    </main>
  );
}
