import type { Metadata } from "next";
import NotFoundContent from "./NotFoundContent";
import "./not-found.css";

const notFoundTitle = "Page not found | Aria Kianzad";
const notFoundDescription = "The page you requested could not be found.";

export const metadata: Metadata = {
  title: notFoundTitle,
  description: notFoundDescription,
  alternates: { canonical: null },
  robots: { index: false, follow: false },
  openGraph: {
    type: "website",
    locale: "en_US",
    title: notFoundTitle,
    description: notFoundDescription,
  },
  twitter: {
    card: "summary",
    title: notFoundTitle,
    description: notFoundDescription,
  },
};

export default function NotFound() {
  return <NotFoundContent />;
}
