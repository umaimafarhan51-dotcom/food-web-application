import Link from "next/link";
import { ZestoraLogo } from "./ZestoraLogo";

export function Footer() {
  return (
    <footer className="mt-20 bg-charcoal text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <ZestoraLogo variant="dark" size="md" showTagline />
            <p className="mt-4 text-sm leading-relaxed text-white/65">
              Connecting hungry customers, standout local kitchens, and speedy
              riders through one electric-fast food delivery platform.
            </p>
          </div>

          <div>
            <h3 className="font-poppins text-sm font-semibold text-lime-zest">
              Explore
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-white/70">
              <li>
                <Link href="/restaurants" className="hover:text-white">
                  All Restaurants
                </Link>
              </li>
              <li>
                <Link href="/restaurants?category=burgers" className="hover:text-white">
                  Burgers & American
                </Link>
              </li>
              <li>
                <Link href="/restaurants?category=pizza" className="hover:text-white">
                  Wood-Fired Pizza
                </Link>
              </li>
              <li>
                <Link href="/restaurants?category=sushi" className="hover:text-white">
                  Fresh Sushi & Bowls
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-poppins text-sm font-semibold text-lime-zest">
              Platform Portals
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-white/70">
              <li>
                <Link href="/orders" className="hover:text-white">
                  Track My Order
                </Link>
              </li>
              <li>
                <Link href="/restaurant" className="hover:text-white">
                  Restaurant Dashboard
                </Link>
              </li>
              <li>
                <Link href="/rider" className="hover:text-white">
                  Rider Delivery Hub
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white">
                  Admin Operations
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-poppins text-sm font-semibold text-lime-zest">
              Promo Codes (Demo)
            </h3>
            <div className="mt-3 space-y-2 text-xs">
              <div className="rounded-xl border border-white/15 bg-white/5 px-3 py-2">
                <span className="font-poppins font-bold text-lime-zest">ZEST20</span>
                <p className="text-white/65">20% off orders over $15</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/5 px-3 py-2">
                <span className="font-poppins font-bold text-coral">WELCOME5</span>
                <p className="text-white/65">$5 flat off orders over $12</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row">
          <p>© {new Date().getFullYear()} ZESTORA — Cravings. Delivered. MVP v1.0</p>
          <p>Built with Next.js, TypeScript, Tailwind CSS & Prisma</p>
        </div>
      </div>
    </footer>
  );
}
