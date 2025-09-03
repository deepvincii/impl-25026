import Nav from "@/components/Nav";
import SearchBox from "@/components/SearchBox";
import TranslateBox from "@/components/TranslateBox";
import ProblemBox from "@/components/ProblemBox";
import AiSidebar from "@/components/AiSidebar";

export default function Home() {
    return (
        <div className="flex h-screen bg-[#F9FAFB]">
            <div className="flex-1 flex flex-col">
                <Nav />
                <SearchBox />
                <main className="flex-1 p-8">
                    <div className="max-w-screen-xl mx-auto flex justify-center gap-8">
                        <ProblemBox />
                        <TranslateBox />
                    </div>
                </main>
            </div>
            <AiSidebar />
        </div>
    );
}
