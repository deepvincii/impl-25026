"use client";

import { useEffect } from "react";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";

export default function Tour() {
    useEffect(() => {
        // Check if user has visited before
        const hasVisited = localStorage.getItem("hasVisited");
        
        // Only run tour if user hasn't visited before
        if (!hasVisited) {
            // Mark as visited immediately to prevent multiple executions
            localStorage.setItem("hasVisited", "true");
            
            // Create and start the tour
            const driverObj = driver({
                showProgress: true,
                steps: [
                    {
                        element: "#search-box",
                        popover: {
                            title: "Diagnosis Search & Mapping",
                            description:
                                "Search for NAMASTE and ICD-11 codes here.",
                        },
                    },
                    {
                        element: "#ai-box",
                        popover: {
                            title: "AI Sidebar",
                            description:
                                "Interact with the AI assistant to get relevant codes and information.",
                        },
                    },
                    {
                        element: "#patient-list-box",
                        popover: {
                            title: "Patient List",
                            description:
                                "View and select patients here. To add a condition to a patient, you must first select them from this list.",
                        },
                    },
                    {
                        element: "#problem-box",
                        popover: {
                            title: "Problem List",
                            description:
                                "Add conditions to the selected patient's problem list.",
                        },
                    },
                    {
                        element: "#translate-box",
                        popover: {
                            title: "Translate Mapping",
                            description:
                                "Translate between NAMASTE and ICD-11 codes.",
                        },
                    },
                ],
            });
            
            // Start the tour
            driverObj.drive();
        }
    }, []); // Empty dependency array ensures this only runs once on mount

    return null;
}