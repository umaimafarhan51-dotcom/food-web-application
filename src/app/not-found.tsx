import Link from "next/link";
import { ZestoraLogo } from "@/components/ZestoraLogo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-gray px-4 text-center">
      <ZestoraLogo size="md" showTagline />
      <p className="mt-8 font-poppins text-7xl font-extrabold text-charcoal">
        404
      </p>
      <h1 className="mt-2 font-poppins text-2xl font-bold text-charcoal">
        We couldn&apos;t find that craving.
      </h1>
      <p className="mt-1 max-w-sm text-sm text-muted">
        The page you&apos;re looking for may have moved or sold out. Head back to the
        kitchens!
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className="btn-lime">
          Back Home
        </Link>
        <Link href="/restaurants" className="btn-outline">
          Browse Restaurants
        </Link>
      </div>
    </div>
  );
}
