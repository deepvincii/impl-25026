import React from "react";

import SearchBar from "@/components/SearchBar";
export default function SearchBox() {
    return (
        <div className="flex flex-col p-4 border-2 rounded-lg dark:bg-card dark:border-border">
            {/* Left side */}
            <div className="flex flex-col md:flex-row justify-between ">
                <h1 className="font-bold text-xl md:text-2xl dark:text-card-foreground">
                    Diagnosis Search & Mapping
                </h1>

                {/* Right side */}
                <div className="flex space-x-4 mt-4 md:mt-0">
                    <div className="text-sm bg-[#DBEAFE] text-[#1E40AF] py-1 px-2 rounded-sm font-semibold flex justify-center items-center dark:bg-primary dark:text-primary-foreground">
                        NAMASTE
                    </div>
                    <div className="text-sm bg-[#F3E8FF] text-[#6B21A8] py-1 px-2 rounded-sm font-semibold flex justify-center items-center dark:bg-secondary dark:text-secondary-foreground">
                        ICD-11
                    </div>
                </div>
            </div>
            <SearchBar />
            <p className="text-sm text-[#009362] p-1 dark:text-muted-foreground">
                <span className="font-bold">Guide:</span> type Amavata
            </p>
        </div>
    );
}
