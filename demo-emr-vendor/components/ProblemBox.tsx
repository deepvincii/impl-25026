import React from "react";

// import SearchBar from "@/components/SearchBar";
export default function ProblemBox() {
    return (
        <div className="border-2 rounded-lg h-20 w-full">
            <div className="flex justify-between p-3">
                <h1 className="font-bold text-2xl">Problem list</h1>

                {/* Right side */}
                <div className="flex space-x-4">
                    <div className="text-sm bg-[#10B981] text-white py-1 px-2 rounded-sm font-semibold flex justify-center items-center">
                        + Add Condition
                    </div>
                </div>
            </div>
        </div>
    );
}
