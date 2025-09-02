import Image from "next/image";
import Nav from "@/components/Nav";
import SearchBox from "@/components/SearchBox";
import TranslateBox from "@/components/TranslateBox";
import ProblemBox from "@/components/ProblemBox";

export default function Home() {
    return (
        <div className="bg-[#F9FAFB] w-full h-screen min-h-full box-border">
            <Nav />
            <SearchBox />
            <div className="max-w-screen-xl mx-auto flex justify-center mt-8 gap-8">
                <ProblemBox />
                <TranslateBox />
            </div>
        </div>
    );
}
