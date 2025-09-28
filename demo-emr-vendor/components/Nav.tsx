// components/Nav.tsx
"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import BrandIcon from "./icons/BrandIcon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import FileUpload from "./FileUpload";
import { cn } from "@/lib/utils";
import { Menu, X } from "lucide-react";

// Optional: Define props interface if you plan to add props later
interface NavProps {
    toggleSidebar: () => void;
}

export default function Nav({ toggleSidebar }: NavProps) {
    const pathname = usePathname();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const navItems = [
        { href: "/", label: "Home" },
        { href: "/bundles", label: "Bundles" },
        { href: "/patient-history", label: "Patient History" },
        { href: "/statistics", label: "Statistics" },
        { href: "/audit", label: "Audit Trails" },
        { href: "/change-tracker", label: "Change Tracker" },
    ];

    const isActive = (href: string) => {
        if (href === "/") {
            return pathname === "/";
        }
        return pathname.startsWith(href);
    };

    return (
        <nav className="bg-white border-b border-gray-200 dark:bg-background dark:border-gray-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo - Left Side */}
                    <div className="flex-shrink-0">
                        <Link
                            href="/"
                            className="flex items-center space-x-3"
                        >
                            <BrandIcon />
                            <div className="flex flex-col">
                                <span className="text-lg font-semibold text-gray-900 dark:text-white">
                                    Namaste SETU
                                </span>
                                <span className="text-xs text-gray-500 dark:text-gray-400 -mt-1">
                                    NAMASTE + ICD-11 Integration
                                </span>
                            </div>
                        </Link>
                    </div>

                    {/* Navigation Links - Center */}
                    <div className="hidden md:flex items-center space-x-8">
                        {navItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "text-sm font-medium transition-colors duration-200",
                                    isActive(item.href)
                                        ? "text-blue-600 dark:text-blue-400"
                                        : "text-gray-700 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400"
                                )}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </div>

                    {/* Right Side Actions */}
                    <div className="flex items-center space-x-4">
                        {/* File Upload */}
                        <div className="hidden md:block">
                            <FileUpload />
                        </div>

                        {/* User Profile */}
                        <a
                            href="#"
                            className="p-1 text-gray-700 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400 transition-colors duration-200"
                        >
                            <Avatar className="h-8 w-8">
                                <AvatarImage
                                    src="/doc.png"
                                    className="object-cover"
                                />
                                <AvatarFallback className="text-xs">Doc</AvatarFallback>
                            </Avatar>
                        </a>

                        {/* AI Sidebar Toggle */}
                        <button
                            onClick={toggleSidebar}
                            className="p-1 text-gray-700 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400 transition-colors duration-200"
                        >
                            <Image
                                src="/ai-icon.png"
                                alt="AI Icon"
                                width={24}
                                height={24}
                            />
                        </button>

                        {/* Mobile Menu Toggle */}
                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="md:hidden p-1 text-gray-700 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400 transition-colors duration-200"
                        >
                            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                    </div>
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="md:hidden border-t border-gray-200 dark:border-gray-700 py-4">
                        <div className="flex flex-col space-y-3">
                            {navItems.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={cn(
                                        "text-sm font-medium transition-colors duration-200",
                                        isActive(item.href)
                                            ? "text-blue-600 dark:text-blue-400"
                                            : "text-gray-700 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400"
                                    )}
                                >
                                    {item.label}
                                </Link>
                            ))}
                            <div className="pt-2">
                                <FileUpload />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
}
