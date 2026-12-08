import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, JetBrains_Mono, Radio_Canada_Big } from "next/font/google";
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

const jetbrains = JetBrains_Mono({
    variable: "--font-jetbrains",
    subsets: ["latin"],
    weight: ["400", "500"],
});

const sans = Radio_Canada_Big({
    variable: "--font-sans-face",
    subsets: ["latin"],
    weight: ["400", "500", "600"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "NamasteSetu",
    description: "Mock EMR to showcase the bridge API between NAMASTE & ICD-11",
};

export const viewport: Viewport = { themeColor: "#050505" };

// Runs before paint so a saved white mode never flashes dark.
const themeScript = `try{if(localStorage.getItem('setu:theme')==='light'){document.documentElement.dataset.theme='light';document.querySelector('meta[name=theme-color]')?.setAttribute('content','#e8e8e8')}}catch(e){}`;

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            className={`dark ${geistSans.variable} ${sans.variable} ${geistMono.variable} ${jetbrains.variable}`}
            suppressHydrationWarning
        >
            <head>
                <script dangerouslySetInnerHTML={{ __html: themeScript }} />
            </head>
            <body className="antialiased">
                {/* Gradients the metal icon strokes reference: url(#metal), url(#metal-dim), url(#bar-metal) */}
                <svg width="0" height="0" className="absolute" aria-hidden="true">
                    <defs>
                        <linearGradient id="metal" gradientUnits="userSpaceOnUse" x1="0" y1="2" x2="0" y2="22">
                            <stop offset="0" style={{ stopColor: "var(--metal-a)" }} />
                            <stop offset="1" style={{ stopColor: "var(--metal-b)" }} />
                        </linearGradient>
                        <linearGradient id="metal-dim" gradientUnits="userSpaceOnUse" x1="0" y1="2" x2="0" y2="22">
                            <stop offset="0" style={{ stopColor: "var(--metal-dim-a)" }} />
                            <stop offset="1" style={{ stopColor: "var(--metal-dim-b)" }} />
                        </linearGradient>
                        <linearGradient id="bar-metal" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0" style={{ stopColor: "var(--metal-a)" }} />
                            <stop offset="1" style={{ stopColor: "var(--metal-b)" }} />
                        </linearGradient>
                    </defs>
                </svg>
                <ThemeProvider
                    attribute="class"
                    defaultTheme="dark"
                    enableSystem={false}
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
