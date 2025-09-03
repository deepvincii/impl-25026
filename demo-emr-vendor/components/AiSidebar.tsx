"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function AiSidebar() {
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
        setMessages(newMessages);
        setInput("");

        try {
            const res = await fetch("http://localhost:3001/fhir/ai-search", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ message: input }),
            });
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
        }
    };

    return (
        <div className="w-90 bg-white border-l border-gray-200 flex flex-col h-screen">
            <div className="p-4 border-b">
                <h2 className="text-lg font-semibold">
                    NamasteSetu ai (v1.0.0)
                </h2>
            </div>
            <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                    {messages.map((msg, index) => (
                        <div
                            key={index}
                            className={`flex items-start gap-2 ${
                                msg.role === "user" ? "justify-end" : ""
                            }`}
                        >
                            {/* {msg.role === 'ai' && (
                                <Avatar className="w-8 h-8">
                                    <AvatarFallback>AI</AvatarFallback>
                                </Avatar>
                            )} */}
                            <div
                                className={`rounded-lg p-2 max-w-xs break-words ${
                                    msg.role === "user"
                                        ? "bg-blue-500 text-white"
                                        : "bg-gray-200"
                                }`}
                            >
                                {msg.content}
                            </div>
                            {/* {msg.role === 'user' && (
                                <Avatar className="w-8 h-8">
                                    <AvatarFallback>U</AvatarFallback>
                                </Avatar>
                            )} */}
                        </div>
                    ))}
                </div>
            </ScrollArea>
            <div className="p-4 border-t">
                <div className="flex gap-2">
                    <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask something..."
                        onKeyPress={(e) => e.key === "Enter" && handleSend()}
                    />
                    <Button onClick={handleSend}>Send</Button>
                </div>
            </div>
        </div>
    );
}
