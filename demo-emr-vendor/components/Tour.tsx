"use client";

import { useEffect } from "react";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";

export default function Tour() {
    useEffect(() => {
        const driverObj = driver({
            showProgress: true,
            steps: [
                {
                    element: "#search-box",
                    popover: {
                        title: "Diagnosis Search & Mapping",
                        description: "Search for NAMASTE and ICD-11 codes here.",
                    },
                },
                {
                    element: "#problem-box",
                    popover: {
                        title: "Problem List",
                        description: "Add conditions to the patient's problem list.",
                    },
                },
                {
                    element: "#translate-box",
                    popover: {
                        title: "Translate Mapping",
                        description: "Translate between NAMASTE and ICD-11 codes.",
                    },
                },
            ],
        });

        const handleStartTour = () => {
            driverObj.drive();
        };

        const tourButton = document.getElementById("tour-button");
        if (tourButton) {
            tourButton.addEventListener("click", handleStartTour);
        }

        return () => {
            if (tourButton) {
                tourButton.removeEventListener("click", handleStartTour);
            }
        };
    }, []);

    return null;
}
