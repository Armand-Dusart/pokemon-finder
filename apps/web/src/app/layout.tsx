import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import "../index.css";
import Header from "@/components/header";
import Providers from "@/components/providers";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo";

const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"],
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
});

export const metadata: Metadata = {
	metadataBase: new URL(SITE_URL),
	applicationName: SITE_NAME,
	title: {
		default: `${SITE_NAME} : types, stats et faiblesses`,
		template: `%s | ${SITE_NAME}`,
	},
	description: SITE_DESCRIPTION,
	alternates: {
		canonical: "/",
	},
	openGraph: {
		title: `${SITE_NAME} : types, stats et faiblesses`,
		description: SITE_DESCRIPTION,
		url: "/",
		siteName: SITE_NAME,
		locale: "fr_FR",
		type: "website",
	},
	twitter: {
		card: "summary",
		title: `${SITE_NAME} : types, stats et faiblesses`,
		description: SITE_DESCRIPTION,
	},
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html
			lang="fr"
			className="light"
			data-theme="light"
			data-vibrant-palette="true"
			data-scrollbar="thin"
			suppressHydrationWarning
		>
			<body
				className={`${geistSans.variable} ${geistMono.variable} overflow-x-hidden antialiased`}
			>
				<Providers>
					<a
						className="fixed top-3 left-3 z-50 -translate-y-24 rounded-xl border-[3px] border-black bg-white px-4 py-3 font-black text-foreground shadow-[0_4px_0_0_rgb(0_0_0)] transition-transform focus:translate-y-0 motion-reduce:transition-none"
						href="#main-content"
					>
						Aller au contenu principal
					</a>
					<div className="grid min-h-svh min-w-0 grid-rows-[auto_1fr] overflow-x-hidden">
						<Header />
						{children}
					</div>
				</Providers>
			</body>
		</html>
	);
}
