"use client"

import React, { useState, useRef, useEffect, useMemo } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { Bot, Send, X, Loader2 } from "lucide-react"
import { BG_IMAGE } from "@/lib/game-config"
import { cn } from "@/lib/utils"

export function AIAgentChat() {
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)

  const transport = useMemo(
    () => new DefaultChatTransport({ api: "/api/chat" }),
    []
  )

  const { messages, sendMessage, status, error, setMessages } = useChat({ transport })

  const isLoading = status === "streaming" || status === "submitted"

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, error])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return
    const text = input.trim()
    setInput("")
    sendMessage({ text })
  }

  const handleRetry = () => {
    // Clear messages and allow user to try again
    setMessages([])
  }

  const quickPrompts = [
    "How do I win on Easy mode?",
    "Tips for 4x4 board?",
    "Tell me about Monad",
    "How does AI difficulty work?",
  ]

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "fixed bottom-4 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full shadow-xl transition-all",
          "bg-gradient-to-br from-primary to-primary/80 text-primary-foreground",
          "hover:scale-110 hover:shadow-2xl active:scale-95",
          isOpen && "rotate-0"
        )}
        aria-label={isOpen ? "Close AI Agent" : "Open AI Agent"}
      >
        {isOpen ? <X className="h-6 w-6" /> : <Bot className="h-6 w-6" />}
      </button>

      {/* Chat Panel */}
      {isOpen && (
        <div className="fixed bottom-20 right-4 z-50 flex h-[480px] w-[360px] flex-col overflow-hidden rounded-2xl bg-card shadow-2xl animate-slide-up sm:w-[380px]">
          {/* Header */}
          <div className="flex items-center gap-3 bg-gradient-to-r from-primary to-primary/80 px-4 py-3">
            <img
              src={BG_IMAGE || "/placeholder.svg"}
              alt="Monad XOX Agent"
              className="h-10 w-10 rounded-full border-2 border-primary-foreground/30 object-cover"
              crossOrigin="anonymous"
            />
            <div className="flex-1">
              <div className="text-sm font-bold text-primary-foreground">Monad XOX Agent</div>
              <div className="flex items-center gap-1.5 text-xs text-primary-foreground/70">
                <div className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Online — Powered by AI
              </div>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Bot className="mb-3 h-12 w-12 text-primary/30" />
                <p className="mb-1 text-sm font-semibold text-card-foreground">Monad XOX AI Agent</p>
                <p className="mb-4 text-xs text-muted-foreground">
                  Ask me about game strategies, Monad blockchain, or anything else!
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => {
                        sendMessage({ text: prompt })
                      }}
                      className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-card-foreground transition-colors hover:bg-primary/10 hover:border-primary"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message) => {
              const isUser = message.role === "user"
              return (
                <div
                  key={message.id}
                  className={cn(
                    "mb-3 flex",
                    isUser ? "justify-end" : "justify-start"
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                      isUser
                        ? "rounded-br-md bg-gradient-to-r from-primary to-primary/80 text-primary-foreground"
                        : "rounded-bl-md bg-muted/20 text-card-foreground border border-border"
                    )}
                  >
                    {message.parts.map((part, index) => {
                      if (part.type === "text") {
                        return (
                          <span key={index} className="whitespace-pre-wrap">
                            {part.text}
                          </span>
                        )
                      }
                      if (part.type === "tool-invocation") {
                        if (part.state === "output-available") {
                          return null // Tool output is summarized by the model
                        }
                        return (
                          <span key={index} className="inline-flex items-center gap-1 text-xs text-muted-foreground italic">
                            <Loader2 className="h-3 w-3 animate-spin" />
                            Thinking...
                          </span>
                        )
                      }
                      return null
                    })}
                  </div>
                </div>
              )
            })}

            {error && (
              <div className="mb-3 flex justify-start">
                <div className="max-w-[85%] rounded-2xl rounded-bl-md border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm">
                  <p className="text-destructive">Connection error. Please try again.</p>
                  <button
                    onClick={handleRetry}
                    className="mt-2 rounded-md bg-destructive/20 px-3 py-1 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/30"
                  >
                    Reset Chat
                  </button>
                </div>
              </div>
            )}

            {isLoading && messages[messages.length - 1]?.role === "user" && (
              <div className="mb-3 flex justify-start">
                <div className="rounded-2xl rounded-bl-md border border-border bg-muted/20 px-3.5 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <div className="h-2 w-2 animate-bounce rounded-full bg-primary/50" style={{ animationDelay: "0ms" }} />
                    <div className="h-2 w-2 animate-bounce rounded-full bg-primary/50" style={{ animationDelay: "150ms" }} />
                    <div className="h-2 w-2 animate-bounce rounded-full bg-primary/50" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="border-t border-border p-3">
            <div className="flex items-center gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask the AI agent..."
                disabled={isLoading}
                className="flex-1 rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-card-foreground placeholder-muted-foreground outline-none transition-colors focus:border-primary disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-md transition-all hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Send message"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}
