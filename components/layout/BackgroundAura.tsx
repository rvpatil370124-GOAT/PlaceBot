"use client"

import { useEffect, useState } from "react"
import { useTheme } from "next-themes"

export function BackgroundAura() {
  const [mousePosition, setMousePosition] = useState({ x: 50, y: 50 })
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === "dark"

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Subtle parallax effect on mouse move
      const x = (e.clientX / window.innerWidth) * 100
      const y = (e.clientY / window.innerHeight) * 100
      setMousePosition({ x, y })
    }

    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [])

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      {/* Primary indigo aura - top right, follows mouse slightly */}
      <div 
        className={`absolute w-[800px] h-[800px] rounded-full blur-[150px] transition-all duration-[2000ms] ease-out ${isDark ? "opacity-25" : "opacity-[0.12]"}`}
        style={{ 
          background: isDark 
            ? "radial-gradient(circle, #6366F1 0%, #4F46E5 30%, transparent 70%)"
            : "radial-gradient(circle, #4F46E5 0%, #6366F1 30%, transparent 70%)",
          top: `calc(-400px + ${mousePosition.y * 0.15}px)`,
          right: `calc(-400px + ${(100 - mousePosition.x) * 0.15}px)`,
        }}
      />
      
      {/* Secondary emerald aura - bottom left */}
      <div 
        className={`absolute w-[600px] h-[600px] rounded-full blur-[120px] transition-all duration-[2000ms] ease-out ${isDark ? "opacity-20" : "opacity-[0.08]"}`}
        style={{ 
          background: isDark
            ? "radial-gradient(circle, #10B981 0%, #059669 30%, transparent 70%)"
            : "radial-gradient(circle, #059669 0%, #10B981 30%, transparent 70%)",
          bottom: `calc(-300px + ${(100 - mousePosition.y) * 0.1}px)`,
          left: `calc(-300px + ${mousePosition.x * 0.1}px)`,
        }}
      />

      {/* Tertiary accent - center top, subtle pulse */}
      <div 
        className={`absolute top-[10%] left-[40%] w-[400px] h-[400px] rounded-full blur-[100px] animate-pulse ${isDark ? "opacity-10" : "opacity-[0.06]"}`}
        style={{ 
          background: isDark
            ? "radial-gradient(circle, #8B5CF6 0%, transparent 70%)"
            : "radial-gradient(circle, #7C3AED 0%, transparent 70%)",
          animationDuration: "8s",
        }}
      />

      {/* Subtle noise texture overlay */}
      <div 
        className={`absolute inset-0 ${isDark ? "opacity-[0.015]" : "opacity-[0.02]"}`}
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />
      
      {/* Grid pattern with gradient fade */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(to bottom, transparent 0%, var(--app-bg) 100%),
            radial-gradient(circle at 1px 1px, var(--app-grid) 1px, transparent 0)
          `,
          backgroundSize: "100% 100%, 32px 32px",
        }}
      />

      {/* Vignette effect - only in dark mode */}
      {isDark && (
        <div 
          className="absolute inset-0"
          style={{
            background: "radial-gradient(ellipse at center, transparent 0%, transparent 50%, rgba(3, 7, 18, 0.4) 100%)",
          }}
        />
      )}

      {/* Light mode subtle edge shadow */}
      {!isDark && (
        <div 
          className="absolute inset-0"
          style={{
            background: "radial-gradient(ellipse at center, transparent 60%, rgba(0, 0, 0, 0.02) 100%)",
          }}
        />
      )}
    </div>
  )
}
