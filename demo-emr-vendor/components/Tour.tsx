"use client";

import { driver } from "driver.js";
import "driver.js/dist/driver.css";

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
                description:
                    'Add conditions to the patient\'s problem list by clicking on the "+ Add condition" button',
            },
        },
        {
            element: "#translate-box",
            popover: {
                title: "Translate Mapping",
                description: "Translate between NAMASTE and ICD-11 codes.",
            },
        },
        {
            element: "#ai-box",
            popover: {
                title: "AI search",
                description:
                    "You can use natural language to search the ICD-11 and Namaste codes, we are using RAG cosine similarity to give you the closest match",
            },
        },
    ],
});

export const startTour = () => {
    driverObj.drive();
};

export default function Tour() {
    return null;
}
