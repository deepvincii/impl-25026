import React from "react";

import SearchBar from "@/components/SearchBar";
export default function SearchBox() {
    return (
        <div className="flex flex-col p-4 m-8 mb-0 border-2 rounded-lg">
            {/* Left side */}
            <div className="flex justify-between ">
                <h1 className="font-bold text-2xl">
                    Diagnosis Search & Mapping
                </h1>

                {/* Right side */}
                <div className="flex space-x-4">
                    <div className="text-sm bg-[#DBEAFE] text-[#1E40AF] py-1 px-2 rounded-sm font-semibold flex justify-center items-center">
                        NAMASTE
                    </div>
                    <div className="text-sm bg-[#F3E8FF] text-[#6B21A8] py-1 px-2 rounded-sm font-semibold flex justify-center items-center">
                        ICD-11
                    </div>
                </div>
            </div>
            <SearchBar />
            <p className="text-sm text-[#009362] p-1">
                <span className="font-bold">Guide:</span> type Amavata
            </p>
        </div>
    );
}
