import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./custom.css";
import { TranslationProvider } from "./context/TranslationContext";
import { ProblemListProvider } from "./context/ProblemListContext";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "Namaste SETU",
    description: "Mock EMR to showcase the bridge API between NAMASTE & ICD-11",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body
                className={`${geistSans.variable} ${geistMono.variable} antialiased}`}
            >
                <ProblemListProvider>
                    <TranslationProvider>{children}</TranslationProvider>
                </ProblemListProvider>
            </body>
        </html>
    );
}
