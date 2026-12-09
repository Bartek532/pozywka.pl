import clsx from "clsx";
import localFont from "next/font/local";
import NextTopLoader from "nextjs-toploader";

import { Analytics } from "components/common/analytics/Analytics";
import { Layout } from "components/layout/Layout";
import { DEFAULT_METADATA, DEFAULT_VIEWPORT } from "lib/metadata";

import "../styles/globals.scss";

export const metadata = DEFAULT_METADATA;
export const viewport = DEFAULT_VIEWPORT;

// next/font names the font family after these constants. Keep the suffix: some stylesheets say
// `font-family: Inconsolata`, which must not match the self-hosted font.
const inconsolataFont = localFont({
  src: [
    {
      path: "../public/fonts/Inconsolata-Regular.ttf",
      weight: "300",
    },
    {
      path: "../public/fonts/Inconsolata-SemiBold.ttf",
      weight: "500",
    },
    {
      path: "../public/fonts/Inconsolata-Bold.ttf",
      weight: "700",
    },
  ],
  display: "swap",
  variable: "--font-inconsolata",
});

const jostFont = localFont({
  src: [
    {
      path: "../public/fonts/Jost-Regular.ttf",
      weight: "300",
    },
    {
      path: "../public/fonts/Jost-SemiBold.ttf",
      weight: "500",
    },
    {
      path: "../public/fonts/Jost-Bold.ttf",
      weight: "700",
    },
  ],
  display: "swap",
  variable: "--font-jost",
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="pl-PL"
      dir="ltr"
      itemType="http://schema.org/WebPage"
      className={clsx(inconsolataFont.variable, jostFont.variable)}
    >
      <body>
        <NextTopLoader color="#ec5946" height={4} showSpinner={false} />
        <Layout>{children}</Layout>
        <Analytics />
      </body>
    </html>
  );
}
