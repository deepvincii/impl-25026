// components/Nav.tsx
"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import BrandIcon from "./icons/BrandIcon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import FileUpload from "./FileUpload";
// import { AvatarFallback, AvatarImage } from "@/components/u";

// Optional: Define props interface if you plan to add props later
interface NavProps {
    toggleSidebar: () => void;
}

export default function Nav({ toggleSidebar }: NavProps) {
    return (
        <nav className="bg-white border-gray-500 dark:bg-background">
            <div className="max-w-screen-xl flex flex-wrap items-center justify-between mx-auto p-4">
                <Link
                    href="/"
                    className="flex items-center space-x-3 rtl:space-x-reverse"
                >
                    <BrandIcon />
                    <span className="self-center text-2xl font-semibold whitespace-nowrap flex flex-col gap-0 dark:text-foreground">
                        <span className="text-xl">Namaste SETU</span>
                        <span className="text-sm font-light text-gray-500 mt-[-3px]">
                            NAMASTE + ICD-11 Integration
                        </span>
                    </span>
                </Link>
                <div
                    className="hidden w-full md:block md:w-auto"
                    id="navbar-default"
                >
                    <ul className="font-medium flex flex-col p-4 md:p-0 mt-4 border border-gray-100 rounded-lg bg-gray-50 md:flex-row md:space-x-8 rtl:space-x-reverse md:mt-0 md:border-0 md:bg-white items-center dark:bg-background md:dark:bg-background dark:border-border">
                        {/* <li>
                            <a
                                href="#"
                                className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0 dark:text-foreground md:dark:hover:text-primary dark:hover:bg-accent dark:hover:text-accent-foreground md:dark:hover:bg-transparent"
                            >
                                <div className="bg-[#10b98134] text-[#10B981] font-bold text-base py-1 px-3 rounded-full">
                                    FHIR R4 Compliant
                                </div>
                            </a>
                        </li> */}
                        <li>
                            <Link
                                href="/bundles"
                                className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0 dark:text-foreground md:dark:hover:text-primary dark:hover:bg-accent dark:hover:text-accent-foreground md:dark:hover:bg-transparent cursor-pointer"
                            >
                                Bundles
                            </Link>
                        </li>
                        <li>
                            <Link
                                href="/patient-history"
                                className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0 dark:text-foreground md:dark:hover:text-primary dark:hover:bg-accent dark:hover:text-accent-foreground md:dark:hover:bg-transparent cursor-pointer"
                            >
                                Patient History
                            </Link>
                        </li>
                        <li>
                            <Link
                                href="/statistics"
                                className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0 dark:text-foreground md:dark:hover:text-primary dark:hover:bg-accent dark:hover:text-accent-foreground md:dark:hover:bg-transparent cursor-pointer"
                            >
                                Statistics
                            </Link>
                        </li>
                        <li>
                            <Link
                                href="/audit"
                                className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0 dark:text-foreground md:dark:hover:text-primary dark:hover:bg-accent dark:hover:text-accent-foreground md:dark:hover:bg-transparent cursor-pointer"
                            >
                                Audit Trails
                            </Link>
                        </li>
                        <li>
                            <Link
                                href="/change-tracker"
                                className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0 dark:text-foreground md:dark:hover:text-primary dark:hover:bg-accent dark:hover:text-accent-foreground md:dark:hover:bg-transparent cursor-pointer"
                            >
                                Change Tracker
                            </Link>
                        </li>
                        <li>
                            <FileUpload />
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
                        <li>
                            <button
                                onClick={toggleSidebar}
                                className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0 dark:text-foreground md:dark:hover:text-primary dark:hover:bg-accent dark:hover:text-accent-foreground md:dark:hover:bg-transparent cursor-pointer"
                            >
                                <Image
                                    src="/ai-icon.png"
                                    alt="AI Icon"
                                    width={32}
                                    height={32}
                                />
                            </button>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>
    );
}
