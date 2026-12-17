import React from "react";
import HeroSection from "../landing/HeroSection";
import ShowcaseSections from "../landing/ShowcaseSections";

function Hero() {
  return (
    <div className="w-full overflow-x-hidden bg-background text-foreground">
      <HeroSection />
      <ShowcaseSections />
    </div>
  );
}

export default Hero;
