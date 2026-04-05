"use client"

import { FileText, Menu } from "lucide-react"
import { Button } from "@/components/ui/button"

interface NavbarProps {
  isConnected: boolean
  onMenuToggle: () => void
}

export function Navbar({ 
  isConnected, 
  onMenuToggle, 
}: NavbarProps) {
  const handleExport = () => {
    window.print()
  }

  return (
    <header className="h-16 border-b border-app-border bg-app-sidebar/60 backdrop-blur-xl flex items-center justify-between px-4 print:hidden transition-colors duration-300">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden text-app-text-muted hover:text-app-text hover:bg-app-surface-hover"
          onClick={onMenuToggle}
          aria-label="Toggle menu"
        >
          <Menu className="w-5 h-5" />
        </Button>
        <h1 className="font-semibold gradient-text hidden sm:block">Nashik Engineering Guide</h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${isConnected ? "bg-emerald-neon animate-pulse" : "bg-red-500"}`}
            aria-hidden="true"
          />
          <span className="text-xs text-app-text-muted hidden sm:inline">
            {isConnected ? "Connected" : "Disconnected"}
          </span>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleExport}
          className="glass border-app-border text-app-text-secondary hover:text-app-text hover:bg-app-surface-hover"
          aria-label="Export chat as PDF"
        >
          <FileText className="w-4 h-4 sm:mr-2" />
          <span className="hidden sm:inline">Export PDF</span>
        </Button>
      </div>
    </header>
  )
}
