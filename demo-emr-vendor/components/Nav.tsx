// components/Nav.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import BrandIcon from "./icons/BrandIcon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
// import { AvatarFallback, AvatarImage } from "@/components/u";

// Optional: Define props interface if you plan to add props later

export default function Nav() {
    const [mounted, setMounted] = useState(false);
    const { theme, setTheme } = useTheme();

    useEffect(() => {
        setMounted(true);
    }, []);
    return (
        <nav className="bg-white border-gray-500 dark:bg-background">
            <div className="max-w-screen-xl flex flex-wrap items-center justify-between mx-auto p-4">
                <a
                    href={process.env.NEXT_PUBLIC_API_URL}
                    className="flex items-center space-x-3 rtl:space-x-reverse"
                >
                    <BrandIcon />
                    <span className="self-center text-2xl font-semibold whitespace-nowrap flex flex-col gap-0 dark:text-foreground">
                        <span className="text-xl">Namaste SETU</span>
                        <span className="text-sm font-light text-gray-500 mt-[-3px]">
                            NAMASTE + ICD 11 Integration
                        </span>
                    </span>
                </a>
                <button
                    data-collapse-toggle="navbar-default"
                    type="button"
                    className="inline-flex items-center p-2 w-10 h-10 justify-center text-sm text-gray-500 rounded-lg md:hidden hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-200 dark:text-muted-foreground dark:hover:bg-accent dark:focus:ring-ring"
                    aria-controls="navbar-default"
                    aria-expanded="false"
                >
                    <span className="sr-only">Open main menu</span>
                    <svg
                        className="w-5 h-5"
                        aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 17 14"
                    >
                        <path
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M1 1h15M1 7h15M1 13h15"
                        />
                    </svg>
                </button>
                <div
                    className="hidden w-full md:block md:w-auto"
                    id="navbar-default"
                >
                    <ul className="font-medium flex flex-col p-4 md:p-0 mt-4 border border-gray-100 rounded-lg bg-gray-50 md:flex-row md:space-x-8 rtl:space-x-reverse md:mt-0 md:border-0 md:bg-white items-center dark:bg-background md:dark:bg-background dark:border-border">
                        <li>
                            <a
                                href="#"
                                className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0 dark:text-foreground md:dark:hover:text-primary dark:hover:bg-accent dark:hover:text-accent-foreground md:dark:hover:bg-transparent"
                            >
                                <div className="bg-[#10b98134] text-[#10B981] font-bold text-base py-1 px-3 rounded-full">
                                    FHIR R4 Compliant
                                </div>
                            </a>
                        </li>

                        <li>
                            <button
                                onClick={() =>
                                    setTheme(
                                        theme === "dark" ? "light" : "dark"
                                    )
                                }
                                className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0 dark:text-foreground md:dark:hover:text-primary dark:hover:bg-accent dark:hover:text-accent-foreground md:dark:hover:bg-transparent"
                            >
                                {mounted && (theme === "dark" ? (
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="h-6 w-6"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                                        />
                                    </svg>
                                ) : (
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="h-6 w-6"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                                        />
                                    </svg>
                                ))}
                            </button>
                        </li>

                        <li>
                            <button
                                onClick={() => {
                                    window.open(
                                        `${process.env.NEXT_PUBLIC_API_URL}/audit-log`,
                                        "_blank"
                                    );
                                }}
                                className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0 dark:text-foreground md:dark:hover:text-primary dark:hover:bg-accent dark:hover:text-accent-foreground md:dark:hover:bg-transparent"
                            >
                                Audit Log
                            </button>
                        </li>

                        <li>
                            <a
                                href="#"
                                className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0 dark:text-foreground md:dark:hover:text-primary dark:hover:bg-accent dark:hover:text-accent-foreground md:dark:hover:bg-transparent"
                            >
                                <Avatar>
                                    <AvatarImage
                                        src="/doc.png"
                                        className="object-cover"
                                    />
                                    <AvatarFallback>Doc</AvatarFallback>
                                </Avatar>
                            </a>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>
    );
}
