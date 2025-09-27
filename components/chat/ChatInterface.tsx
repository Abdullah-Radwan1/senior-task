"use client";
import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader } from "../ui/card";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { ScrollArea } from "../ui/scroll-area";

import { Avatar, AvatarFallback } from "../ui/avatar";
import { ChatMessage } from "@/types/chat.types";
import { useWellStore } from "@/hooks/zustand_store";

const initialMessages: ChatMessage[] = [
  {
    id: "1",
    type: "assistant",
    content:
      "Hello! I'm your well data analysis assistant, How can I assist you today?",
    timestamp: new Date(Date.now() - 60000),
  },
];

export function ChatInterface() {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector(
        "[data-radix-scroll-area-viewport]"
      );
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  };
  const { selectedWell } = useWellStore(); // 👈 get from Zustand store
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: input,

          fileData: selectedWell, // 👈 pass from state/context
        }),
      });

      const data = await res.json();

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content: data.description,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 2).toString(),
          type: "assistant",
          content: `⚠️ Sorry, something went wrong with the AI response.,${err}`,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <Card className="z-40 xl:mr-0 mr-4   col-span-5 xl:col-span-1  border-l  shadow-none border-b-0 min-h-[10vh] flex flex-col">
      <CardHeader className="flex-shrink-0 shadow-none">
        <h1 className="flex items-center gap-2 text-xl">
          <Bot color="rgb(243 85 0)" className=" h-5 w-5" />
          Well Data Assistant
        </h1>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col  p-0 shadow-none border-0">
        <ScrollArea ref={scrollAreaRef} className="flex-1 p-4">
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${
                  message.type === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {message.type === "assistant" && (
                  <Avatar className="h-6 w-6 flex-shrink-0">
                    <AvatarFallback className="rgb(243 85 0)  ">
                      <Bot className=" h-6 w-6 text-white p-1" />
                    </AvatarFallback>
                  </Avatar>
                )}

                <div
                  className={`max-w-[80%]  rounded-lg p-3 ${
                    message.type === "user"
                      ? "bg-primary-color text-white ml-auto"
                      : "bg-muted"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">
                    {message.content}
                  </p>
                  <p
                    suppressHydrationWarning
                    className={`text-xs mt-1 ${
                      message.type === "user"
                        ? "text-primary-foreground/70"
                        : "text-muted-foreground"
                    }`}
                  >
                    <span suppressHydrationWarning className={"text-white/70"}>
                      {formatTime(message.timestamp)}
                    </span>
                  </p>
                </div>

                {message.type === "user" && (
                  <Avatar className="h-8 w-8 flex-shrink-0">
                    <AvatarFallback className="bg-primary-color">
                      <User className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-3 justify-start">
                <Avatar className="h-8 w-8 flex-shrink-0">
                  <AvatarFallback className="rgb(243 85 0)  text-primary-foreground">
                    <Bot color="white" className="h-4 w-4" />
                  </AvatarFallback>
                </Avatar>
                <div className="bg-muted rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm text-muted-foreground">
                      Analyzing data...
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className=" p-4">
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask about your well data..."
              disabled={isLoading}
              className="flex-1"
              max={60}
            />
            <Button
              className="bg-orange-600 hover:bg-orange-700 text-white"
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Ask about rock compositions, logging measurements, depth intervals,
            or data patterns.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
