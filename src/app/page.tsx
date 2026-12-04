import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Services } from "@/components/Services";
import { BodyMap } from "@/components/BodyMap";
import { Journey } from "@/components/Journey";
import { About } from "@/components/About";
import { Reviews } from "@/components/Reviews";
import { Booking } from "@/components/Booking";
import { Faq } from "@/components/Faq";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { FloatingActions } from "@/components/FloatingActions";

export default function Home() {
  return (
    <>
      <Header />
      <main id="contenu">
        <Hero />
        <Services />
        <BodyMap />
        <Journey />
        <About />
        <Reviews />
        <Booking />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <FloatingActions />
    </>
  );
}
