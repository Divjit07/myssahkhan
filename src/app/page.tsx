import { Hero } from "@/components/scenes/Hero";
import { Story } from "@/components/scenes/Story";
import { Stage } from "@/components/scenes/Stage";
import { Music } from "@/components/scenes/Music";
import { Lens } from "@/components/scenes/Lens";
import { Invitation } from "@/components/scenes/Invitation";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Hero />
      <Story />
      <Stage />
      <Music />
      <Lens />
      <Invitation />
      <Footer />
    </>
  );
}
