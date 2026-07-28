import HeroSequence from "./components/HeroSequence";
import CrewLineup from "./components/CrewLineup";
import Navbar from "./components/Navbar";

export default function Home() {
  return (
    <main>
      <Navbar />
      <HeroSequence />
      <CrewLineup />
    </main>
  );
}
