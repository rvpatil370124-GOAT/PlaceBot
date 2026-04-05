"use client"

import { useState } from "react"
import { ChevronDown, ChevronUp, Pencil, Tag, Lock } from "lucide-react"
import {
  type CategoryProfile,
  type CasteCat,
  type Domicile,
  type GenderSeat,
  CASTE_OPTIONS,
  DOMICILE_OPTIONS,
  GENDER_OPTIONS,
  getCasteConstraints,
  resolveCategoryCode,
  resolvePwdCode,
  getCompactLabel,
  CATEGORY_CODE_NAMES,
} from "@/lib/categoryMapping"

interface CategoryContextPanelProps {
  profile: CategoryProfile
  pwdSubCaste: CasteCat
  onChange: (profile: CategoryProfile, pwdSubCaste: CasteCat) => void
}

export function CategoryContextPanel({
  profile,
  pwdSubCaste,
  onChange,
}: CategoryContextPanelProps) {
  const [expanded, setExpanded] = useState(false)

  const constraints = getCasteConstraints(profile.caste)
  const categoryCode =
    profile.caste === "PWD"
      ? resolvePwdCode(pwdSubCaste)
      : resolveCategoryCode(profile)

  const compactLabel = getCompactLabel(profile, categoryCode)
  const codeName = CATEGORY_CODE_NAMES[categoryCode] || categoryCode

  const handleCasteChange = (caste: CasteCat) => {
    const newConstraints = getCasteConstraints(caste)
    onChange(
      {
        caste,
        domicile: newConstraints.domicileLocked || profile.domicile,
        gender: newConstraints.genderLocked || profile.gender,
      },
      caste === "PWD" ? "Open" : pwdSubCaste
    )
  }

  const handleDomicileChange = (domicile: Domicile) => {
    if (constraints.domicileLocked) return
    onChange({ ...profile, domicile }, pwdSubCaste)
  }

  const handleGenderChange = (gender: GenderSeat) => {
    if (constraints.genderLocked) return
    onChange({ ...profile, gender }, pwdSubCaste)
  }

  const handlePwdSubCasteChange = (sub: CasteCat) => {
    onChange(profile, sub)
  }

  return (
    <div className="max-w-4xl mx-auto mb-3">
      <div className="glass-card rounded-2xl overflow-hidden transition-all duration-300">
        {/* Collapsed bar */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-primary/5 transition-colors duration-200 group"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center w-6 h-6 rounded-lg bg-primary/15">
              <Tag className="w-3 h-3 text-primary" />
            </div>
            <span className="text-xs font-medium text-app-text-muted">Your profile</span>

            {/* Compact pills */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/15 text-primary">
                {compactLabel}
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-app-surface-hover text-app-text-muted">
                {categoryCode}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-app-text-muted group-hover:text-app-text transition-colors">
            <Pencil className="w-3 h-3" />
            {expanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </div>
        </button>

        {/* Expanded panel */}
        {expanded && (
          <div className="px-4 pb-4 pt-1 border-t border-app-border/50 space-y-4 animate-in">
            {/* Row 1: Caste category */}
            <div>
              <label className="text-[10px] font-semibold text-app-text-muted uppercase tracking-wider mb-2 block">
                Caste category
              </label>
              <div className="flex flex-wrap gap-1.5">
                {CASTE_OPTIONS.map(({ value, label }) => (
                  <button
                    key={value}
                    onClick={() => handleCasteChange(value)}
                    className={`text-xs font-medium px-3 py-1.5 rounded-xl transition-all duration-200
                      ${profile.caste === value
                        ? "bg-primary text-primary-foreground shadow-md shadow-primary/20 scale-[1.03]"
                        : "glass hover:bg-primary/10 hover:text-app-text text-app-text-secondary"
                      }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* PWD sub-caste (only when PWD is selected) */}
            {profile.caste === "PWD" && constraints.pwdSubCastes && (
              <div>
                <label className="text-[10px] font-semibold text-app-text-muted uppercase tracking-wider mb-2 block">
                  PWD — Sub-category
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {constraints.pwdSubCastes.map((sub) => (
                    <button
                      key={sub}
                      onClick={() => handlePwdSubCasteChange(sub)}
                      className={`text-xs font-medium px-3 py-1.5 rounded-xl transition-all duration-200
                        ${pwdSubCaste === sub
                          ? "bg-rose-500 text-white shadow-md shadow-rose-500/20 scale-[1.03]"
                          : "glass hover:bg-rose-500/10 hover:text-app-text text-app-text-secondary"
                        }`}
                    >
                      {sub}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Row 2: Domicile */}
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <label className="text-[10px] font-semibold text-app-text-muted uppercase tracking-wider">
                  Domicile
                </label>
                {constraints.domicileLocked && (
                  <Lock className="w-2.5 h-2.5 text-app-text-muted" />
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {DOMICILE_OPTIONS.map(({ value, label }) => {
                  const isLocked = constraints.domicileLocked !== null && constraints.domicileLocked !== value
                  return (
                    <button
                      key={value}
                      onClick={() => handleDomicileChange(value)}
                      disabled={isLocked}
                      className={`text-xs font-medium px-3 py-1.5 rounded-xl transition-all duration-200
                        ${isLocked
                          ? "opacity-30 cursor-not-allowed bg-app-surface-hover text-app-text-muted"
                          : profile.domicile === value
                            ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20 scale-[1.03]"
                            : "glass hover:bg-emerald-500/10 hover:text-app-text text-app-text-secondary"
                        }`}
                    >
                      {label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Row 3: Gender seats */}
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <label className="text-[10px] font-semibold text-app-text-muted uppercase tracking-wider">
                  Seat type
                </label>
                {constraints.genderLocked && (
                  <Lock className="w-2.5 h-2.5 text-app-text-muted" />
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {GENDER_OPTIONS.map(({ value, label }) => {
                  const isLocked = constraints.genderLocked !== null && constraints.genderLocked !== value
                  return (
                    <button
                      key={value}
                      onClick={() => handleGenderChange(value)}
                      disabled={isLocked}
                      className={`text-xs font-medium px-3 py-1.5 rounded-xl transition-all duration-200
                        ${isLocked
                          ? "opacity-30 cursor-not-allowed bg-app-surface-hover text-app-text-muted"
                          : profile.gender === value
                            ? "bg-violet-500 text-white shadow-md shadow-violet-500/20 scale-[1.03]"
                            : "glass hover:bg-violet-500/10 hover:text-app-text text-app-text-secondary"
                        }`}
                    >
                      {label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Resolved code badge */}
            <div className="flex items-center gap-2 pt-2 border-t border-app-border/30">
              <span className="text-[10px] text-app-text-muted">Resolved CAP code:</span>
              <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-gradient-to-r from-primary/20 to-emerald-500/20 text-app-text border border-primary/20">
                {categoryCode}
              </span>
              <span className="text-[10px] text-app-text-muted">→ {codeName}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
