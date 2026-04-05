"use client"

import { useState, useRef, useEffect, type KeyboardEvent, type ChangeEvent } from "react"
import { Send, Loader2, Command } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FOLLOW_UP_SUGGESTIONS } from "@/lib/constants"

interface ChatInputProps {
  onSend: (message: string) => void
  isLoading: boolean
  isStreaming: boolean
}

export function ChatInput({ onSend, isLoading, isStreaming }: ChatInputProps) {
  const [input, setInput] = useState("")
  const [isFocused, setIsFocused] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const isDisabled = isLoading || isStreaming

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = "auto"
      textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`
    }
  }, [input])

  // Auto-focus on mount and after streaming/loading finishes
  useEffect(() => {
    if (!isDisabled) {
      setTimeout(() => textareaRef.current?.focus(), 10)
    }
  }, [isDisabled])

  const handleSubmit = () => {
    if (!input.trim() || isDisabled) return
    onSend(input.trim())
    setInput("")
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value)
  }

  const handleSuggestion = (suggestion: string) => {
    onSend(suggestion)
  }

  return (
    <div className="border-t border-app-border bg-app-sidebar/60 backdrop-blur-xl p-4 print:hidden transition-colors duration-300">
      {/* Command Bar Style Input */}
      <div className="max-w-4xl mx-auto">
        <div 
          className={`flex items-end gap-3 glass-card rounded-2xl p-2 transition-all duration-300
            ${isFocused ? "command-bar-focus" : ""}`}
        >
          {/* Command icon */}
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-app-surface-hover flex-shrink-0">
            <Command className="w-4 h-4 text-app-text-muted" />
          </div>

          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder="Ask about admissions, cutoffs, placements, fees..."
              disabled={isDisabled}
              rows={1}
              className="w-full bg-transparent border-0 px-2 py-2 text-app-text placeholder:text-app-text-muted
                focus:outline-none focus:ring-0
                disabled:opacity-50 disabled:cursor-not-allowed
                resize-none min-h-[40px] max-h-[120px] transition-colors duration-300"
              aria-label="Chat message input"
            />
            {input.length > 200 && (
              <span className="absolute bottom-1 right-2 text-xs text-app-text-muted">
                {input.length}
              </span>
            )}
          </div>

          <Button
            onClick={handleSubmit}
            disabled={isDisabled || !input.trim()}
            className={`bg-primary hover:bg-primary/90 text-primary-foreground h-10 w-10 rounded-xl flex-shrink-0 glow-indigo
              ${input.trim() && !isDisabled ? "animate-glow-pulse hover:animate-none" : ""}`}
            aria-label="Send message"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </Button>
        </div>

        {/* Suggested Follow-ups */}
        <div className="flex flex-wrap gap-2 mt-3">
          {FOLLOW_UP_SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => handleSuggestion(suggestion)}
              disabled={isDisabled}
              className="text-xs px-3 py-1.5 rounded-full glass-card text-app-text-muted
                hover:bg-primary/10 hover:text-app-text transition-all duration-200 hover:scale-105
                disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label={`Suggest: ${suggestion}`}
            >
              {suggestion}
            </button>
          ))}
        </div>

        {/* Keyboard hint */}
        <p className="text-xs text-app-text-muted text-center mt-2">
          Press <kbd className="px-1.5 py-0.5 rounded glass-card text-[10px]">Enter</kbd> to send,{" "}
          <kbd className="px-1.5 py-0.5 rounded glass-card text-[10px]">Shift</kbd> +{" "}
          <kbd className="px-1.5 py-0.5 rounded glass-card text-[10px]">Enter</kbd> for new line
        </p>
      </div>
    </div>
  )
}
