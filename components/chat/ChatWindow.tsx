"use client"

import { useEffect } from "react"
import { ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ChatMessage } from "./ChatMessage"
import { WelcomeScreen } from "./WelcomeScreen"
import { LoadingMessage } from "./LoadingMessage"
import { useScrollAnchor } from "@/hooks/useScrollAnchor"
import type { PinnedItem } from "@/components/widgets/ComparisonTray"
import type { Message } from "@/hooks/useChat"

interface ChatWindowProps {
  messages: Message[]
  isLoading: boolean
  onOpenEligibility?: () => void
  categoryCode?: string
  onPinCompare?: (college: string, branch: string) => void
  pinnedItems?: PinnedItem[]
}

export function ChatWindow({ messages, isLoading, onOpenEligibility, categoryCode, onPinCompare, pinnedItems }: ChatWindowProps) {
  const { scrollRef, showScrollButton, isAtBottom, scrollToBottom } = useScrollAnchor()

  // Auto-scroll on new messages
  useEffect(() => {
    if (isAtBottom) {
      scrollToBottom()
    }
  }, [messages, isAtBottom, scrollToBottom])

  if (messages.length === 0 && !isLoading) {
    return <WelcomeScreen onOpenEligibility={onOpenEligibility} categoryCode={categoryCode} />
  }

  return (
    <div className="flex-1 relative overflow-hidden">
      {/* Scrollable Message List */}
      <div
        ref={scrollRef}
        className="h-full overflow-y-auto scroll-smooth"
        role="log"
        aria-label="Chat messages"
        aria-live="polite"
      >
        <div className="max-w-4xl mx-auto py-4">
          {messages.map((message) => (
            <ChatMessage
              key={message.id}
              message={message}
              onPinCompare={onPinCompare}
              pinnedItems={pinnedItems}
            />
          ))}
          {isLoading && <LoadingMessage />}
        </div>
      </div>

      {/* Scroll to Bottom FAB */}
      {showScrollButton && (
        <Button
          onClick={scrollToBottom}
          size="icon"
          className="absolute bottom-4 right-4 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full shadow-lg shadow-primary/30 z-10"
          aria-label="Scroll to bottom"
        >
          <ChevronDown className="w-5 h-5" />
        </Button>
      )}
    </div>
  )
}
