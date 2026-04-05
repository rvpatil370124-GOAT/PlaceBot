"use client"

import { GraduationCap } from "lucide-react"

export function LoadingMessage() {
  return (
    <div className="flex gap-3 p-4 animate-slide-in-left">
      {/* Bot Avatar */}
      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0 glow-indigo">
        <GraduationCap className="w-4 h-4 text-primary-foreground" />
      </div>

      {/* Loading Content */}
      <div className="glass-card p-4 rounded-2xl flex flex-col gap-2">
        {/* Animated Dots */}
        <div className="flex items-center gap-1.5">
          <span
            className="w-2 h-2 rounded-full bg-cyber-indigo animate-bounce"
            style={{ animationDelay: "0ms" }}
          />
          <span
            className="w-2 h-2 rounded-full bg-emerald-neon animate-bounce"
            style={{ animationDelay: "150ms" }}
          />
          <span
            className="w-2 h-2 rounded-full bg-cyber-indigo animate-bounce"
            style={{ animationDelay: "300ms" }}
          />
        </div>

        {/* Subtitle */}
        <p className="text-xs text-app-text-muted">Searching placement data...</p>
      </div>
    </div>
  )
}
