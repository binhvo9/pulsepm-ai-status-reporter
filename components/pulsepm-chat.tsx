// components/pulsepm-chat.tsx
"use client";

/**
 * PulsePM Chat UI
 * - Calls real API
 * - Loading + error handling
 * - Export buttons (Email / Slack / Jira)
 * - Portfolio-ready
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { Bot, Send, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import ExportButtons from "@/components/export-buttons";

type Role = "user" | "assistant";

type ChatMessage = {
    id: string;
    role: Role;
    content: string;
};

function uid() {
    return Math.random().toString(16).slice(2);
}

export default function PulsePMChat() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [input, setInput] = useState("");
    const [messages, setMessages] = useState<ChatMessage[]>(() => [
        {
            id: "welcome",
            role: "assistant",
            content:
                "Hi — I’m PulsePM. Paste your project notes and I’ll turn them into an executive-ready status update.\n\nTry: “We finished the API route, but the UI still needs error handling. Risk: timeline slip if QA finds blockers.”",
        },
    ]);

    const viewportRef = useRef<HTMLDivElement | null>(null);

    const canSend = useMemo(() => input.trim().length > 0, [input]);

    useEffect(() => {
        const el = viewportRef.current;
        if (!el) return;
        el.scrollTop = el.scrollHeight;
    }, [messages]);

    async function onSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!canSend || isLoading) return;

        const text = input.trim();
        setInput("");
        setError(null);

        const userMsg: ChatMessage = {
            id: uid(),
            role: "user",
            content: text,
        };
        setMessages((prev) => [...prev, userMsg]);

        try {
            setIsLoading(true);

            const res = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: text }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data?.error || `Request failed (${res.status})`);
            }

            const assistantMsg: ChatMessage = {
                id: uid(),
                role: "assistant",
                content: data.reply ?? "No reply returned.",
            };

            setMessages((prev) => [...prev, assistantMsg]);
        } catch (err: any) {
            setError(err?.message || "Something went wrong.");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="min-h-screen p-4 md:p-8">
            <div className="mx-auto w-full max-w-4xl">
                <Card className="overflow-hidden">
                    <CardHeader className="border-b">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <div className="text-xl font-semibold">PulsePM</div>
                                <div className="text-sm text-muted-foreground">
                                    AI Smart Status Reporter (Portfolio Demo)
                                </div>
                            </div>

                            <div className="text-right">
                                <div className="text-xs text-muted-foreground">Mode</div>
                                <div className="text-sm font-medium">Live API</div>
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent className="p-0">
                        <ScrollArea className="h-[70vh]">
                            <div ref={viewportRef} className="p-4 md:p-6 space-y-4">
                                {messages.map((m) => {
                                    const isUser = m.role === "user";
                                    return (
                                        <div
                                            key={m.id}
                                            className={`flex ${isUser ? "justify-end" : "justify-start"
                                                }`}
                                        >
                                            <div
                                                className={`flex max-w-[85%] items-start gap-3 ${isUser ? "flex-row-reverse" : ""
                                                    }`}
                                            >
                                                <Avatar className="h-8 w-8 shrink-0">
                                                    <AvatarFallback
                                                        className={
                                                            isUser
                                                                ? "bg-primary text-primary-foreground"
                                                                : "bg-muted"
                                                        }
                                                    >
                                                        {isUser ? (
                                                            <User className="h-4 w-4" />
                                                        ) : (
                                                            <Bot className="h-4 w-4" />
                                                        )}
                                                    </AvatarFallback>
                                                </Avatar>

                                                <div>
                                                    <div
                                                        className={`rounded-lg px-4 py-2.5 text-sm whitespace-pre-wrap break-words ${isUser
                                                                ? "bg-primary text-primary-foreground"
                                                                : "bg-muted"
                                                            }`}
                                                    >
                                                        {m.content}
                                                    </div>

                                                    {/* EXPORT BUTTONS — ONLY FOR ASSISTANT */}
                                                    {m.role === "assistant" && (
                                                        <ExportButtons
                                                            rawReply={m.content}
                                                            projectName="PulsePM"
                                                        />
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </ScrollArea>

                        <div className="border-t p-3 md:p-4">
                            {error && (
                                <div className="mb-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={onSubmit} className="flex gap-2">
                                <input
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="Paste your notes… (progress, risks, blockers, next steps)"
                                    disabled={isLoading}
                                    className="flex-1 rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
                                />

                                <Button type="submit" disabled={!canSend || isLoading}>
                                    <Send className="h-4 w-4" />
                                    <span className="ml-2 hidden sm:inline">
                                        {isLoading ? "Sending..." : "Send"}
                                    </span>
                                </Button>
                            </form>

                            <div className="mt-2 text-xs text-muted-foreground">
                                Tip: Keep it messy. PulsePM will clean it up later.
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="mt-4 text-xs text-muted-foreground">
                    © {new Date().getFullYear()} PulsePM — portfolio prototype.
                </div>
            </div>
        </div>
    );
}
