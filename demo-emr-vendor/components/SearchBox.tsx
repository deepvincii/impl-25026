import React from "react";

import SearchBar from "@/components/SearchBar";
export default function SearchBox() {
    return (
        <div id="search-box" className="flex flex-col p-4 border-2 rounded-lg dark:bg-card dark:border-border">
            {/* Left side */}
            <div className="flex flex-col md:flex-row justify-between ">
                <h1 className="font-bold text-xl md:text-2xl dark:text-card-foreground">
                    Diagnosis Search & Mapping
                </h1>

                {/* Right side */}
                <div className="flex space-x-4 mt-4 md:mt-0">
                    <div className="text-sm bg-blue-100 text-blue-800 py-1 px-2 rounded-md font-semibold flex justify-center items-center dark:bg-blue-900 dark:text-blue-200">
                        NAMASTE
                    </div>
                    <div className="text-sm bg-purple-100 text-purple-800 py-1 px-2 rounded-md font-semibold flex justify-center items-center dark:bg-purple-900 dark:text-purple-200">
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
