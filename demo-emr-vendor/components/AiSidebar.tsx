"use client";
import { useState } from "react";

import { Dispatch, SetStateAction } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";

interface AiSidebarProps {
    open: boolean;
    setOpen: Dispatch<SetStateAction<boolean>>;
}

export default function AiSidebar({ open, setOpen }: AiSidebarProps) {
    const [loading, setLoading] = useState<boolean>(false);
    const [messages, setMessages] = useState<
        { role: "user" | "ai"; content: string }[]
    >([]);
    const [input, setInput] = useState("");

    const handleSend = async () => {
        if (!input.trim()) return;

        const newMessages = [
            ...messages,
            { role: "user" as const, content: input },
        ];
        setLoading(true);
        setMessages(newMessages);
        setInput("");

        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/fhir/ai-search`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ message: input }),
                }
            );
            const data = await res.json();

            setMessages([
                ...newMessages,
                { role: "ai" as const, content: data.results },
            ]);
        } catch (err) {
            console.error("AI search failed", err);
            setMessages([
                ...newMessages,
                {
                    role: "ai" as const,
                    content: "Error: Could not connect to the AI service.",
                },
            ]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Button
                onClick={() => setOpen(!open)}
                className="fixed top-4 right-4 z-50"
                variant="outline"
            >
                {open ? "Close AI" : "Open AI"}
            </Button>

            <div
                className={`fixed top-0 right-0 w-[350px] bg-white border-l border-gray-200 flex flex-col h-screen transition-transform duration-300 ease-in-out dark:bg-background dark:border-border ${
                    open ? "translate-x-0" : "translate-x-full"
                }`}
            >
                <div className="p-4 border-b dark:border-border">
                    <h2 className="text-lg font-semibold dark:text-card-foreground">
                        NamasteSetu ai (v1.0.0)
                    </h2>
                </div>
                <ScrollArea className="flex-1 p-4 pb-0">
                    <div className="space-y-4 flex-1 flex flex-col text-center">
                        {messages.length === 0 && (
                            <div className="w-full bg-blue-200 p-4 rounded dark:bg-primary dark:text-primary-foreground">
                                Your personal AI Natural Language to ICD-11 and
                                Namaste codes Processor built in.
                            </div>
                        )}
                        {messages.map((msg, index) => (
                            <div
                                key={index}
                                className={`flex items-start gap-2 ${
                                    msg.role === "user" ? "justify-end" : ""
                                }`}
                            >
                                <div
                                    className={`rounded-lg p-2 max-w-xs break-words ${
                                        msg.role === "user"
                                            ? "bg-primary text-primary-foreground"
                                            : "bg-muted text-muted-foreground"
                                    }`}
                                >
                                    {msg.content}
                                </div>
                            </div>
                        ))}
                    </div>

                    {loading && (
                        <div className="bg-blue-400 bottom-0 left-0 right-0 absolute text-white rounded-tl-md rounded-tr-md flex items-center gap-2 text-center px-2">
                            Processing user Request
                            <svg
                                className="size-4 fill-white"
                                width="24"
                                height="24"
                                stroke="#fff"
                                viewBox="0 0 24 24"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <g>
                                    <circle
                                        cx="12"
                                        cy="12"
                                        r="9.5"
                                        fill="none"
                                        strokeWidth="3"
                                        strokeLinecap="round"
                                    >
                                        <animate
                                            attributeName="stroke-dasharray"
                                            dur="1.5s"
                                            calcMode="spline"
                                            values="0 150;42 150;42 150;42 150"
                                            keyTimes="0;0.475;0.95;1"
                                            keySplines="0.42,0,0.58,1;0.42,0,0.58,1;0.42,0,0.58,1"
                                            repeatCount="indefinite"
                                        />
                                        <animate
                                            attributeName="stroke-dashoffset"
                                            dur="1.5s"
                                            calcMode="spline"
                                            values="0;-16;-59;-59"
                                            keyTimes="0;0.475;0.95;1"
                                            keySplines="0.42,0,0.58,1;0.42,0,0.58,1;0.42,0,0.58,1"
                                            repeatCount="indefinite"
                                        />
                                    </circle>
                                    <animateTransform
                                        attributeName="transform"
                                        type="rotate"
                                        dur="2s"
                                        values="0 12 12;360 12 12"
                                        repeatCount="indefinite"
                                    />
                                </g>
                            </svg>
                        </div>
                    )}
                </ScrollArea>
                <div className="p-4 border-t dark:border-border">
                    <div className="flex gap-2">
                        <Input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask something..."
                            onKeyDown={(e) => e.key === "Enter" && handleSend()}
                        />
                        <Button onClick={handleSend}>Send</Button>
                    </div>
                </div>
            </div>
        </>
    );
}
