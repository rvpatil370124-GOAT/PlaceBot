"use client"

import { useState, useEffect } from "react"
import { Zap, TrendingUp } from "lucide-react"
import { TICKER_PLACEMENTS, COLLEGE_COLORS, type CollegeName } from "@/lib/constants"

export function PlacementTicker() {
  const [isPaused, setIsPaused] = useState(false)
  const [showPulse, setShowPulse] = useState(false)

  // Periodic pulse effect to draw attention
  useEffect(() => {
    const interval = setInterval(() => {
      setShowPulse(true)
      setTimeout(() => setShowPulse(false), 1000)
    }, 15000)
    return () => clearInterval(interval)
  }, [])

  // Triple the items for seamless infinite scroll
  const items = [...TICKER_PLACEMENTS, ...TICKER_PLACEMENTS, ...TICKER_PLACEMENTS]

  return (
    <div 
      className={`h-10 bg-gradient-to-r from-app-surface/80 via-app-surface/60 to-app-surface/80 backdrop-blur-md border-t border-app-border/50 overflow-hidden print:hidden transition-all duration-300 ${showPulse ? "border-t-primary/50" : ""}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="flex items-center h-full">
        {/* Live indicator */}
        <div className="flex items-center gap-2 px-4 border-r border-app-border/50 h-full bg-app-surface/80 flex-shrink-0 z-10">
          <div className="relative">
            <Zap className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-emerald-500 rounded-full" />
          </div>
          <span className="text-xs font-medium text-app-text-muted uppercase tracking-wider hidden sm:inline">Live</span>
        </div>

        {/* Scrolling content */}
        <div className={`flex items-center h-full whitespace-nowrap ${isPaused ? "" : "animate-ticker"}`}>
          {items.map((placement, index) => {
            const colors = COLLEGE_COLORS[placement.college as CollegeName]
            const isHighPackage = placement.package >= 10
            
            return (
              <div 
                key={index} 
                className={`flex items-center gap-2 px-6 py-1 transition-all duration-300 hover:bg-primary/5 cursor-default group ${isHighPackage ? "bg-gradient-to-r from-transparent via-primary/5 to-transparent" : ""}`}
              >
                {isHighPackage && (
                  <TrendingUp className="w-3 h-3 text-emerald-600 dark:text-emerald-400 animate-pulse" />
                )}
                <span className="text-emerald-600 dark:text-emerald-400 text-xs font-semibold group-hover:scale-105 transition-transform">
                  {placement.count} students
                </span>
                <span className="text-app-text-muted text-xs">from</span>
                <span className={`text-xs font-semibold ${colors.text} px-1.5 py-0.5 rounded ${colors.bg} group-hover:scale-105 transition-transform`}>
                  {placement.college}
                </span>
                <span className="text-app-text-muted text-xs">placed at</span>
                <span className="text-app-text text-xs font-semibold group-hover:text-primary transition-colors">
                  {placement.company}
                </span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${isHighPackage ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400" : "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-400"}`}>
                  ₹{placement.package} LPA
                </span>
                <span className="text-app-border mx-2">|</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
