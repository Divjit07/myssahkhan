import type { Metadata } from "next";
import Image from "next/image";
import dynamic from "next/dynamic";
import { assets } from "@/content/assets";
import { bookingCopy } from "@/content/copy";
import { SectionHeading } from "@/components/ui/SectionHeading";

// react-hook-form + the zod resolver are only needed on this route — force
// a chunk boundary so they never end up in the home page's first-load JS
// (US-018 budget: <250KB gzip first load).
const BookingForm = dynamic(() => import("@/components/BookingForm").then((m) => m.BookingForm), {
  loading: () => <div className="mx-auto h-96 w-full max-w-xl animate-pulse rounded-sm bg-ivory/5" />,
});

export const metadata: Metadata = {
  title: "Book Myssah",
  description:
    "Send a booking inquiry for Myssah — weddings, private events, corporate galas, concerts, and festivals.",
};

export default function BookingPage() {
  const asset = assets.booking.bgImage;

  return (
    <div className="relative min-h-screen overflow-hidden px-5 pb-24 pt-32 sm:px-10">
      <div className="absolute inset-0 -z-10">
        <Image
          src={asset.src}
          alt={asset.alt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
          style={{ objectPosition: asset.focalPoint }}
        />
        <div className="absolute inset-0 bg-void/85" />
      </div>

      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 text-center">
        <SectionHeading eyebrow={bookingCopy.eyebrow} align="center">
          {bookingCopy.heading}
        </SectionHeading>
        <p className="max-w-md text-ivory-dim">{bookingCopy.statement}</p>
      </div>

      <div className="mt-12">
        <BookingForm />
      </div>
    </div>
  );
}
