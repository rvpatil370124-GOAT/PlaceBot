"use client"

import { useState, useMemo } from "react"
import { GraduationCap, User, Copy, Check, Pin, HelpCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ComparisonCard } from "@/components/widgets/ComparisonCard"
import { TrendChart } from "@/components/widgets/TrendChart"
import { CapRoundExplainer } from "@/components/widgets/CapRoundExplainer"
import { COLLEGES, type CollegeName } from "@/lib/constants"
import type { PinnedItem } from "@/components/widgets/ComparisonTray"
import type { Message } from "@/hooks/useChat"

const DEFAULT_BRANCH = "Computer Engineering"

// Detect college names mentioned in message content
function detectColleges(content: string): CollegeName[] {
  return COLLEGES.filter((college) => content.includes(college))
}

// Detect CAP round mentions in message content
function detectRounds(content: string): number[] {
  const lower = content.toLowerCase()
  const rounds: number[] = []
  if (/round\s*1|r1\b|first\s+round|1st\s+round|first\s+merit/i.test(lower)) rounds.push(1)
  if (/round\s*2|r2\b|second\s+round|2nd\s+round|second\s+merit/i.test(lower)) rounds.push(2)
  if (/round\s*3|r3\b|third\s+round|3rd\s+round|arc\s+round|final\s+round/i.test(lower)) rounds.push(3)
  return rounds
}

interface ChatMessageProps {
  message: Message
  onPinCompare?: (college: string, branch: string) => void
  pinnedItems?: PinnedItem[]
}

function formatContent(content: string) {
  // Simple markdown-like formatting
  return content.split("\n").map((line, i) => {
    // Bold text
    let formatted = line.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    
    // Handle headings
    if (line.startsWith("### ")) {
      return (
        <h4
          key={i}
          className="text-sm font-semibold text-app-text mt-3 mb-1"
          dangerouslySetInnerHTML={{ __html: formatted.slice(4) }}
        />
      )
    }
    if (line.startsWith("## ")) {
      return (
        <h3
          key={i}
          className="text-base font-semibold text-app-text mt-4 mb-2"
          dangerouslySetInnerHTML={{ __html: formatted.slice(3) }}
        />
      )
    }

    // Handle list items
    if (line.startsWith("- ")) {
      return (
        <li
          key={i}
          className="ml-4 text-app-text-secondary"
          dangerouslySetInnerHTML={{ __html: formatted.slice(2) }}
        />
      )
    }

    // Handle numbered lists
    const numberedMatch = line.match(/^(\d+)\.\s/)
    if (numberedMatch) {
      return (
        <li
          key={i}
          className="ml-4 text-app-text-secondary"
          dangerouslySetInnerHTML={{ __html: formatted.slice(numberedMatch[0].length) }}
        />
      )
    }

    // Empty lines
    if (!line.trim()) {
      return <br key={i} />
    }

    // Regular paragraph
    return (
      <p
        key={i}
        className="text-app-text-secondary"
        dangerouslySetInnerHTML={{ __html: formatted }}
      />
    )
  })
}

export function ChatMessage({ message, onPinCompare, pinnedItems = [] }: ChatMessageProps) {
  const [copied, setCopied] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [forceShowRounds, setForceShowRounds] = useState(false)
  const isUser = message.role === "user"
  const timestamp = new Date(message.timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  })

  // Detect college names in assistant messages for pin buttons
  const detectedColleges = useMemo(() => {
    if (isUser || message.isStreaming) return []
    return detectColleges(message.content)
  }, [message.content, isUser, message.isStreaming])

  // Detect CAP round mentions in assistant messages
  const detectedRounds = useMemo(() => {
    if (isUser || message.isStreaming) return []
    return detectRounds(message.content)
  }, [message.content, isUser, message.isStreaming])

  const isCollegePinned = (college: string) =>
    pinnedItems.some((p) => p.college === college)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (isUser) {
    return (
      <div className="flex justify-end gap-3 p-4 animate-slide-in-left">
        <div className="max-w-[80%] md:max-w-[60%]">
          <div className="bg-primary text-primary-foreground p-4 rounded-tl-2xl rounded-bl-2xl rounded-tr-sm shadow-lg shadow-primary/20">
            <p>{message.content}</p>
          </div>
          <p className="text-xs text-app-text-muted mt-1 text-right">{timestamp}</p>
        </div>
        <div className="w-8 h-8 rounded-full glass-card flex items-center justify-center flex-shrink-0">
          <User className="w-4 h-4 text-app-text-muted" />
        </div>
      </div>
    )
  }

  return (
    <div 
      className="flex gap-3 p-4 animate-slide-in-left group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Bot Avatar */}
      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0 glow-indigo">
        <GraduationCap className="w-4 h-4 text-primary-foreground" />
      </div>

      {/* Message Content */}
      <div className="max-w-[80%] md:max-w-[70%] flex-1">
        <div className="relative glass-card p-4 rounded-tr-2xl rounded-br-2xl rounded-tl-sm transition-all duration-300 hover:glow-indigo">
          <div className="text-sm leading-relaxed">
            {formatContent(message.content)}
            {message.isStreaming && (
              <span className="inline-block w-0.5 h-4 bg-primary ml-0.5 animate-pulse" />
            )}
          </div>
          
          {/* Copy button - appears on hover */}
          {!message.isStreaming && isHovered && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              className="absolute top-2 right-2 h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity bg-app-surface-hover hover:bg-app-surface"
              aria-label="Copy message"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-app-text-muted" />
              )}
            </Button>
          )}
        </div>

        {/* Widgets */}
        {message.hasTable && message.tableData && !message.isStreaming && (
          <ComparisonCard data={message.tableData} />
        )}
        {message.hasTrend && message.chartData && !message.isStreaming && (
          <TrendChart data={message.chartData} />
        )}

        {/* Pin to compare buttons — appear when colleges are mentioned */}
        {detectedColleges.length > 0 && onPinCompare && (
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            {detectedColleges.map((college) => {
              const pinned = isCollegePinned(college)
              return (
                <button
                  key={college}
                  onClick={() => onPinCompare(college, DEFAULT_BRANCH)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium
                    transition-all duration-200 border
                    ${pinned
                      ? "bg-primary/15 text-primary border-primary/30 shadow-sm shadow-primary/10"
                      : "bg-app-surface-hover text-app-text-muted border-app-border/50 hover:bg-primary/10 hover:text-primary hover:border-primary/30"
                    }`}
                  title={pinned ? `${college} pinned` : `Pin ${college} to compare`}
                >
                  <Pin className={`w-3 h-3 ${pinned ? "fill-primary" : ""}`} />
                  {pinned ? `${college} pinned` : `Pin ${college}`}
                </button>
              )
            })}
          </div>
        )}

        {/* CAP Round Explainer — auto-shown when rounds are mentioned */}
        {detectedRounds.length > 0 && (
          <CapRoundExplainer
            mentionedRounds={detectedRounds}
            forceOpen={forceShowRounds}
          />
        )}

        <div className="flex items-center gap-1.5 mt-1">
          <p className="text-xs text-app-text-muted">{timestamp}</p>
          {/* "?" icon for re-showing round explainer after dismissal */}
          {detectedRounds.length > 0 && (
            <button
              onClick={() => setForceShowRounds((prev) => !prev)}
              className="w-4 h-4 rounded-full flex items-center justify-center
                text-app-text-muted hover:text-primary hover:bg-primary/10
                transition-all duration-200"
              title="Understanding CAP Rounds"
              aria-label="Show CAP round explainer"
            >
              <HelpCircle className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
