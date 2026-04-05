"use client"

import { useState, useCallback, useRef } from "react"
import type { ComparisonRow, TrendData } from "@/lib/constants"

export interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
  isStreaming?: boolean
  hasTable?: boolean
  hasTrend?: boolean
  chartData?: TrendData[]
  tableData?: ComparisonRow[]
}

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).substring(2)
}

export function useChat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isConnected] = useState(true)
  const streamingRef = useRef<NodeJS.Timeout | null>(null)

  const sendMessage = useCallback(async (content: string, categoryCode?: string) => {
    if (isLoading) return

    if (streamingRef.current) {
      clearInterval(streamingRef.current)
      streamingRef.current = null
    }

    const userMessage: Message = {
      id: newId(),
      role: "user",
      content,
      timestamp: new Date(),
    }

    const apiMessages = [...messages, userMessage].map(({ role, content: c }) => ({
      role,
      content: typeof c === "string" ? c : String(c ?? ""),
    }))

    setMessages((prev) => [...prev, userMessage])
    setIsLoading(true)

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: apiMessages,
          ...(categoryCode ? { categoryCode } : {}),
        }),
      })

      let data: { error?: string; text?: string } = {}
      try {
        data = await response.json()
      } catch {
        data = {}
      }

      if (!response.ok) {
        const errMsg =
          typeof data.error === "string"
            ? data.error
            : `Request failed (${response.status})`
        setMessages((prev) => [
          ...prev,
          {
            id: newId(),
            role: "assistant",
            content: `⚠️ Connection Error: ${errMsg}`,
            timestamp: new Date(),
          },
        ])
        setIsLoading(false)
        return
      }

      const fullContent = typeof data.text === "string" ? data.text : ""
      setIsLoading(false)

      const assistantMessage: Message = {
        id: newId(),
        role: "assistant",
        content: "",
        timestamp: new Date(),
        isStreaming: true,
      }

      setMessages((prev) => [...prev, assistantMessage])

      let charIndex = 0
      streamingRef.current = setInterval(() => {
        if (charIndex < fullContent.length) {
          charIndex++
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMessage.id
                ? { ...msg, content: fullContent.slice(0, charIndex) }
                : msg
            )
          )
        } else {
          if (streamingRef.current) {
            clearInterval(streamingRef.current)
            streamingRef.current = null
          }
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMessage.id
                ? { ...msg, isStreaming: false }
                : msg
            )
          )
        }
      }, 18)
    } catch (err) {
      const errMsg =
        err instanceof Error ? err.message : "Network request failed"
      setMessages((prev) => [
        ...prev,
        {
          id: newId(),
          role: "assistant",
          content: `⚠️ Connection Error: ${errMsg}`,
          timestamp: new Date(),
        },
      ])
      setIsLoading(false)
    }
  }, [messages, isLoading])

  const clearMessages = useCallback(() => {
    if (streamingRef.current) {
      clearInterval(streamingRef.current)
      streamingRef.current = null
    }
    setMessages([])
  }, [])

  return {
    messages,
    isLoading,
    isConnected,
    sendMessage,
    clearMessages,
  }
}
