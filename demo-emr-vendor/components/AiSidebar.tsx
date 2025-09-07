"use client";
import { useEffect, useRef, useState } from "react";

import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Dispatch, SetStateAction } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import Image from "next/image";

interface AiSidebarProps {
    open: boolean;
    setOpen: Dispatch<SetStateAction<boolean>>;
}

export default function AiSidebar({ open, setOpen }: AiSidebarProps) {
    const [loading, setLoading] = useState<boolean>(false);
    const [messages, setMessages] = useState<
        { role: "user" | "ai"; content: any }[]
    >([]);
    const [input, setInput] = useState("");
    const endOfMessagesRef = useRef<HTMLDivElement | null>(null);

    const handleSend = async (text: string | null) => {
        const val = text ?? input;

        if (!val.trim()) return;

        const newMessages = [
            ...messages,
            { role: "user" as const, content: val },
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
                    body: JSON.stringify({ message: val }),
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

    useEffect(() => {
        endOfMessagesRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "end",
        });
    }, [messages]);

    return (
        <>
            <Button
                onClick={() => setOpen(!open)}
                className="fixed top-4 right-4 z-50 md:hidden"
                variant="outline"
            >
                {open ? "Close AI" : "Open AI"}
            </Button>

            <div
                id="ai-box"
                className={`fixed top-0 right-0 w-[350px] bg-white border-l border-gray-200 flex flex-col h-screen transition-transform duration-300 ease-in-out z-20 dark:bg-background dark:border-border ${
                    open ? "translate-x-0" : "translate-x-full"
                }`}
            >
                <div className="p-4 border-b dark:border-border">
                    <h2 className="text-lg font-semibold dark:text-card-foreground">
                        NamasteSetu ai (v2.0.0)
                    </h2>
                </div>
                <div className="relative flex-1 min-h-0">
                    <ScrollArea className="h-full p-4 pb-0 overflow-y-auto">
                        <div className="space-y-4 flex-1 flex flex-col">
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
                                        {Array.isArray(msg.content)
                                            ? (() => {
                                                  const filteredContent =
                                                      msg.content.filter(
                                                          (item: any) =>
                                                              item.confidence >=
                                                              0.3
                                                      );
                                                  if (
                                                      filteredContent.length ===
                                                      0
                                                  ) {
                                                      return (
                                                          <p className="text-sm text-gray-500 dark:text-gray-400">
                                                              No matches found.
                                                              This may be due to
                                                              the smaller
                                                              database used for
                                                              this hackathon,
                                                              which might not
                                                              include all
                                                              diseases.
                                                          </p>
                                                      );
                                                  }
                                                  return (
                                                      <div>
                                                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                                                              Click over a row
                                                              to see the
                                                              definition.
                                                          </p>
                                                          <table className="w-full text-left">
                                                              <thead>
                                                                  <tr>
                                                                      <th className="p-1 text-xs">
                                                                          Namaste
                                                                          Code
                                                                      </th>
                                                                      <th className="p-1 text-xs">
                                                                          ICD-11
                                                                          Code
                                                                      </th>
                                                                      <th className="p-1 text-xs">
                                                                          Name
                                                                      </th>
                                                                      <th className="p-1 text-xs">
                                                                          Confidence
                                                                      </th>
                                                                  </tr>
                                                              </thead>
                                                              <tbody>
                                                                  {filteredContent
                                                                      .sort(
                                                                          (
                                                                              a: any,
                                                                              b: any
                                                                          ) =>
                                                                              b.confidence -
                                                                              a.confidence
                                                                      )
                                                                      .map(
                                                                          (
                                                                              item: any,
                                                                              i: number
                                                                          ) => (
                                                                              <Popover
                                                                                  key={
                                                                                      i
                                                                                  }
                                                                              >
                                                                                  <PopoverTrigger
                                                                                      asChild
                                                                                  >
                                                                                      <tr
                                                                                          key={
                                                                                              i
                                                                                          }
                                                                                          className={`${
                                                                                              i ===
                                                                                              0
                                                                                                  ? "bg-green-200 dark:bg-green-800"
                                                                                                  : ""
                                                                                          }`}
                                                                                      >
                                                                                          <td className="p-1 text-xs">
                                                                                              {
                                                                                                  item.NamasteCode
                                                                                              }
                                                                                          </td>
                                                                                          <td className="p-1 text-xs">
                                                                                              {
                                                                                                  item.MappedICD11Code
                                                                                              }
                                                                                          </td>
                                                                                          <td className="p-1 text-xs">
                                                                                              {
                                                                                                  item.DisplayName
                                                                                              }
                                                                                          </td>
                                                                                          <td className="p-1 text-xs">
                                                                                              {(
                                                                                                  item.confidence *
                                                                                                  100
                                                                                              ).toFixed(
                                                                                                  2
                                                                                              )}

                                                                                              %
                                                                                          </td>
                                                                                      </tr>
                                                                                  </PopoverTrigger>
                                                                                  <PopoverContent>
                                                                                      {
                                                                                          item.Definition
                                                                                      }
                                                                                  </PopoverContent>
                                                                              </Popover>
                                                                          )
                                                                      )}
                                                              </tbody>
                                                          </table>
                                                      </div>
                                                  );
                                              })()
                                            : msg.content}
                                    </div>
                                </div>
                            ))}
                            <div ref={endOfMessagesRef} />
                        </div>
                        {loading && (
                            <div className="bg-blue-400 bottom-0 left-0 right-0 absolute text-white rounded-tl-md rounded-tr-md flex items-center gap-2 text-center px-2">
                                thinking...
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
                        {messages.length === 0 && (
                            <div className="absolute inset-0 flex items-center justify-center p-4">
                                <div className="w-full max-w-sm p-4 rounded  dark:bg-primary dark:text-primary-foreground">
                                    <Image
                                        src="/ai-chat.png"
                                        alt="Logo"
                                        width={70}
                                        height={100}
                                        className="mb-4 -ml-2.5 rounded-md animate-pulse"
                                    />
                                    <h1 className="text-lg font-semibold">
                                        Welcome to NamasteSetu AI
                                    </h1>
                                    <p className="text-sm font-normal text-gray-600">
                                        Ask your query in natural language to
                                        get the closest Namaste and ICD-11
                                        codes.
                                    </p>
                                    {/* Your personal AI natural language bot to
                                    ICD-11 and Namaste codes Processor trained
                                    over the Namaste/icd-11 codes. */}
                                </div>
                            </div>
                        )}
                    </ScrollArea>
                </div>
                <div className="p-4 border-t dark:border-border">
                    <ScrollArea className="w-full whitespace-nowrap rounded-md border mb-2">
                        <div className="flex w-max space-x-2 p-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    handleSend("joint pains in knees");
                                }}
                            >
                                joint pains in knees
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    console.log(1);
                                    handleSend("pain in ear");
                                }}
                            >
                                pain in ear
                            </Button>
                        </div>
                    </ScrollArea>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                        For the purpose of this hackathon, we are using a
                        smaller embedding model. A more computationally powerful
                        model would result in better embeddings and higher
                        confidence scores.
                    </p>
                    <div className="flex gap-2">
                        <Input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask something..."
                            onKeyDown={(e) =>
                                e.key === "Enter" && handleSend(null)
                            }
                        />
                        <Button onClick={() => handleSend(null)}>Send</Button>
                    </div>
                </div>
            </div>
        </>
    );
}
