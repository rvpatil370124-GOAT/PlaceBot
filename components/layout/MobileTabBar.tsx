"use client"

import { Home, BarChart3, MessageSquare } from "lucide-react"

export type MobileTab = "overview" | "compare" | "chat"

interface MobileTabBarProps {
  activeTab: MobileTab
  onTabChange: (tab: MobileTab) => void
  compareCount?: number
}

const TABS: { id: MobileTab; label: string; Icon: typeof Home }[] = [
  { id: "overview", label: "Overview", Icon: Home },
  { id: "compare", label: "Compare", Icon: BarChart3 },
  { id: "chat", label: "Ask AI", Icon: MessageSquare },
]

export function MobileTabBar({ activeTab, onTabChange, compareCount = 0 }: MobileTabBarProps) {
  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-50 bg-app-sidebar/95 backdrop-blur-xl
        border-t border-app-border/50 safe-area-bottom"
      role="tablist"
      aria-label="Mobile navigation"
    >
      <div className="flex items-stretch">
        {TABS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id
          return (
            <button
              key={id}
              role="tab"
              aria-selected={isActive}
              onClick={() => onTabChange(id)}
              className={`flex-1 flex flex-col items-center justify-center gap-1 py-2.5 min-h-[56px]
                transition-all duration-200 relative
                ${isActive
                  ? "text-primary"
                  : "text-app-text-muted active:text-app-text"
                }`}
            >
              {/* Active indicator bar */}
              {isActive && (
                <span className="absolute top-0 inset-x-4 h-[2px] rounded-full bg-primary" />
              )}

              <div className="relative">
                <Icon className={`w-5 h-5 transition-transform duration-200 ${isActive ? "scale-110" : ""}`} />
                {/* Badge for compare count */}
                {id === "compare" && compareCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1
                    rounded-full bg-primary text-primary-foreground
                    text-[9px] font-bold flex items-center justify-center">
                    {compareCount}
                  </span>
                )}
              </div>

              <span className={`text-[10px] font-medium transition-colors duration-200
                ${isActive ? "text-primary" : ""}`}>
                {label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
