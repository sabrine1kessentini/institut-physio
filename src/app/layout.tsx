import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Manrope } from "next/font/google";
import "./globals.css";
import { site, openingHours } from "@/lib/site";
import { services } from "@/lib/services";

const display = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
});

const sans = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} · Kinésithérapie à Sfax`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  keywords: [
    "kinésithérapeute Sfax",
    "kiné Sfax",
    "physiothérapie Sfax",
    "rééducation Sfax",
    "centre de rééducation",
    "Institut Physio",
  ],
  openGraph: {
    type: "website",
    locale: "fr_TN",
    url: site.url,
    siteName: site.name,
    title: `${site.name} · Kinésithérapie à Sfax`,
    description: site.description,
  },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#0b2e33",
};

const dayCodes = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalClinic",
  name: site.name,
  description: site.description,
  url: site.url,
  telephone: site.phone,
  medicalSpecialty: "PhysicalTherapy",
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.street,
    addressLocality: site.address.city,
    postalCode: site.address.postalCode,
    addressCountry: site.address.country,
  },
  openingHoursSpecification: Object.entries(openingHours)
    .filter(([, h]) => h)
    .map(([d, h]) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: dayCodes[Number(d)],
      opens: h!.open,
      closes: h!.close,
    })),
  availableService: services.map((s) => ({
    "@type": "MedicalTherapy",
    name: s.title,
  })),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${display.variable} ${sans.variable} antialiased`}>
      <body className="min-h-screen overflow-x-hidden">
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-cream"
        >
          Aller au contenu
        </a>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}
