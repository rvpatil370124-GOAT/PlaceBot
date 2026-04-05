"use client"

import { useState, useEffect } from "react"
import { Filter, Sparkles, Calendar, GraduationCap } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { DEPARTMENTS, YEARS, type Department, type Year } from "@/lib/constants"

interface GlobalFiltersProps {
  department: Department
  year: Year
  onDepartmentChange: (dept: Department) => void
  onYearChange: (year: Year) => void
}

export function GlobalFilters({
  department,
  year,
  onDepartmentChange,
  onYearChange,
}: GlobalFiltersProps) {
  const [hasChanges, setHasChanges] = useState(false)

  // Flash effect when filters change
  useEffect(() => {
    if (department !== "All" || year !== 2024) {
      setHasChanges(true)
    } else {
      setHasChanges(false)
    }
  }, [department, year])

  const activeFiltersCount = (department !== "All" ? 1 : 0) + (year !== 2024 ? 1 : 0)

  return (
    <div className={`flex items-center gap-3 px-4 py-2 glass rounded-xl transition-all duration-300 ${hasChanges ? "ring-1 ring-primary/30 glow-indigo" : ""}`}>
      <div className="relative">
        <Filter className={`w-4 h-4 transition-colors duration-300 ${hasChanges ? "text-primary" : "text-app-text-muted"}`} />
        {activeFiltersCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-primary text-[10px] font-bold text-primary-foreground rounded-full flex items-center justify-center">
            {activeFiltersCount}
          </span>
        )}
      </div>
      <span className="text-xs text-app-text-muted hidden sm:inline">Filters:</span>
      
      <Select value={department} onValueChange={(val) => onDepartmentChange(val as Department)}>
        <SelectTrigger className={`w-[110px] h-8 text-xs border-app-border text-app-text transition-all duration-200 ${department !== "All" ? "bg-primary/10 border-primary/30" : "bg-app-surface-hover"}`}>
          <GraduationCap className="w-3 h-3 mr-1.5 text-app-text-muted" />
          <SelectValue placeholder="Department" />
        </SelectTrigger>
        <SelectContent className="glass-card border-app-border">
          {DEPARTMENTS.map((dept) => (
            <SelectItem 
              key={dept} 
              value={dept}
              className="text-xs text-app-text hover:bg-primary/10 focus:bg-primary/10 transition-colors"
            >
              <span className="flex items-center gap-2">
                {dept}
                {dept === "CSE" && (
                  <Badge variant="secondary" className="text-[9px] px-1 py-0 h-4 bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 border-0">
                    Popular
                  </Badge>
                )}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={year.toString()} onValueChange={(val) => onYearChange(parseInt(val) as Year)}>
        <SelectTrigger className={`w-[90px] h-8 text-xs border-app-border text-app-text transition-all duration-200 ${year !== 2024 ? "bg-primary/10 border-primary/30" : "bg-app-surface-hover"}`}>
          <Calendar className="w-3 h-3 mr-1.5 text-app-text-muted" />
          <SelectValue placeholder="Year" />
        </SelectTrigger>
        <SelectContent className="glass-card border-app-border">
          {YEARS.map((y) => (
            <SelectItem 
              key={y} 
              value={y.toString()}
              className="text-xs text-app-text hover:bg-primary/10 focus:bg-primary/10 transition-colors"
            >
              <span className="flex items-center gap-2">
                {y}
                {y === 2024 && (
                  <Badge variant="secondary" className="text-[9px] px-1 py-0 h-4 bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-400 border-0">
                    Latest
                  </Badge>
                )}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {hasChanges && (
        <button 
          onClick={() => {
            onDepartmentChange("All")
            onYearChange(2024)
          }}
          className="text-[10px] text-app-text-muted hover:text-primary transition-colors flex items-center gap-1"
        >
          <Sparkles className="w-3 h-3" />
          Reset
        </button>
      )}
    </div>
  )
}
