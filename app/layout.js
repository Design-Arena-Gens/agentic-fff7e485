export const metadata = {
  title: "Ugly Trees in a Beautiful Forest",
  description: "A serene animated forest with a few delightfully ugly trees.",
  metadataBase: new URL("https://agentic-fff7e485.vercel.app"),
  openGraph: {
    title: "Ugly Trees in a Beautiful Forest",
    description: "A serene animated forest with a few delightfully ugly trees.",
    url: "https://agentic-fff7e485.vercel.app",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Ugly Trees in a Beautiful Forest",
    description: "A serene animated forest with a few delightfully ugly trees."
  }
};

import "./globals.css";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
