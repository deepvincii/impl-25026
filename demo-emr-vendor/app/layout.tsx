import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./custom.css";
import { ThemeProvider } from "./context/theme-provider";
import { TranslationProvider } from "./context/TranslationContext";
import { ProblemListProvider } from "./context/ProblemListContext";
import { PatientProvider } from "./context/PatientContext";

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
        <html lang="en" suppressHydrationWarning>
            <body
                className={`${geistSans.variable} ${geistMono.variable} antialiased}`}
            >
                <ThemeProvider
                    attribute="class"
                    defaultTheme="system"
                    enableSystem
                    disableTransitionOnChange
                >
                    <PatientProvider>
                        <ProblemListProvider>
                            <TranslationProvider>{children}</TranslationProvider>
                        </ProblemListProvider>
                    </PatientProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}
