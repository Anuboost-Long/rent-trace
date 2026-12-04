import BrandLogo from "@/components/common/brand-logo";
import { accountPathFor, audienceFor } from "@/constants/audience";
import { Navigation } from "@/constants/navigation";
import { NotificationsRoute } from "@/constants/notifications";
import { Route } from "@/constants/web-routes";
import { getViewer } from "@/utils/viewer";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";

const linkClassName =
  "inline-flex min-h-9 items-center text-sm text-fg-secondary hover:text-foreground hover:underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-border";

type FooterLink = Readonly<{ href: string; label: string }>;
type FooterColumnData = Readonly<{ heading: string; links: FooterLink[] }>;

const browse: FooterLink = { href: Route.listings, label: "Browse rentals" };

export default function SiteFooter() {
  return (
    <footer className="mt-12 border-t border-default">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 md:flex-row md:justify-between">
        <div className="max-w-xs">
          <BrandLogo
            variant="wordmark"
            tone="light"
            alt="RentTrace"
            className="h-7 w-auto"
          />
          <p className="mt-2 text-sm text-fg-secondary">
            Rentals and rent records for tenants and landlords.
          </p>
        </div>
        <Suspense fallback={<FooterSkeleton />}>
          <FooterColumns />
        </Suspense>
      </div>
      <div className="border-t border-default">
        <Copyright />
      </div>
    </footer>
  );
}

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

async function Copyright() {
  const year = await currentYear();
  return (
    <p className="mx-auto w-full max-w-7xl px-4 py-4 text-caption text-fg-tertiary sm:px-6">
      © {year} RentTrace
    </p>
  );
}

function FooterSkeleton() {
  return <div aria-hidden className="h-28 w-full max-w-sm md:w-80" />;
}

async function FooterColumns() {
  const viewer = await getViewer();
  const audience = viewer && audienceFor(viewer);

  const columns: FooterColumnData[] = !viewer
    ? [
        { heading: "Explore", links: [browse] },
        {
          heading: "Account",
          links: [
            { href: Route.auth.sign_up, label: "For landlords" },
            { href: Route.auth.sign_in, label: "Sign in" },
            { href: Route.auth.sign_up, label: "Create account" },
          ],
        },
      ]
    : audience === "tenant"
      ? [
          {
            heading: "Your rentals",
            links: Navigation.tenant.items
              .filter((item) => !item.exact)
              .map(({ href, label }) => ({ href, label })),
          },
          {
            heading: "RentTrace",
            links: [
              browse,
              { href: NotificationsRoute.tenant, label: "Notifications" },
              { href: accountPathFor(viewer), label: "Account settings" },
            ],
          },
        ]
      : [
          { heading: "Explore", links: [browse] },
          {
            heading: "Your area",
            links: [
              ...(audience === "landlord"
                ? [
                    {
                      href: Route.landlord.properties,
                      label: "My properties",
                    },
                  ]
                : []),
              {
                href: audience ? `/${audience}` : Route.auth.onboarding,
                label: "Your area",
              },
              { href: accountPathFor(viewer), label: "Account settings" },
            ],
          },
        ];

  return (
    <nav
      aria-label="Footer"
      className="grid grid-cols-2 gap-x-8 gap-y-6 sm:flex sm:gap-x-16"
    >
      {columns.map((column) => (
        <div key={column.heading} className="min-w-0">
          <p className="text-caption font-medium text-fg-tertiary uppercase tracking-wide">
            {column.heading}
          </p>
          <ul className="mt-2">
            {column.links.map((link) => (
              <li key={link.label}>
                <Link href={link.href} className={linkClassName}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
