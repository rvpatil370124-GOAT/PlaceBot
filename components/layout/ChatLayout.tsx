"use client"

import { useState, useEffect, useCallback } from "react"
import { Sidebar } from "./Sidebar"
import { Navbar } from "./Navbar"
import { BackgroundAura } from "./BackgroundAura"
import { ChatWindow } from "@/components/chat/ChatWindow"
import { ChatInput } from "@/components/chat/ChatInput"
import { PlacementTicker } from "@/components/widgets/PlacementTicker"
import { CategoryContextPanel } from "@/components/widgets/CategoryContextPanel"
import { EligibilityPanel } from "@/components/widgets/EligibilityPanel"
import { ComparisonTray, type PinnedItem } from "@/components/widgets/ComparisonTray"
import { CostCalculator } from "@/components/widgets/CostCalculator"
import { OnboardingModal, type OnboardingAnswers } from "@/components/onboarding/OnboardingModal"
import { MobileTabBar, type MobileTab } from "@/components/layout/MobileTabBar"
import { MobileOverviewTab } from "@/components/layout/MobileOverviewTab"
import { useChat } from "@/hooks/useChat"
import { useIsMobile } from "@/hooks/useIsMobile"
import {
  type CategoryProfile,
  type CasteCat,
  onboardingCategoryToCaste,
  resolveCategoryCode,
  resolvePwdCode,
} from "@/lib/categoryMapping"

const DEFAULT_PROFILE: CategoryProfile = {
  caste: "Open",
  domicile: "Home",
  gender: "All",
}

const MAX_PINNED = 3

export function ChatLayout() {
  const [isDark, setIsDark] = useState(true)
  const [mounted, setMounted] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [showEligibility, setShowEligibility] = useState(false)
  const [showCostCalc, setShowCostCalc] = useState(false)
  const [costCalcColleges, setCostCalcColleges] = useState<string[]>([])
  
  // Mobile specific state
  const isMobile = useIsMobile()
  const [activeMobileTab, setActiveMobileTab] = useState<MobileTab>("overview")
  const [selectedMobileCollege, setSelectedMobileCollege] = useState<string | null>(null)

  // Category profile state
  const [categoryProfile, setCategoryProfile] = useState<CategoryProfile>(DEFAULT_PROFILE)
  const [pwdSubCaste, setPwdSubCaste] = useState<CasteCat>("Open")

  // Comparison tray state (session-only, not persisted)
  const [pinnedItems, setPinnedItems] = useState<PinnedItem[]>([])

  const { messages, isLoading, isConnected, sendMessage } = useChat()

  // Check for streaming state
  const isStreaming = messages.some((m) => m.isStreaming)

  // Compute current category code
  const categoryCode =
    categoryProfile.caste === "PWD"
      ? resolvePwdCode(pwdSubCaste)
      : resolveCategoryCode(categoryProfile)

  // Initialize theme + onboarding + category from localStorage
  useEffect(() => {
    setMounted(true)
    const savedTheme = localStorage.getItem("placebot-theme")
    if (savedTheme) {
      setIsDark(savedTheme === "dark")
    } else {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
      setIsDark(prefersDark)
    }

    // Check onboarding status
    const onboarded = localStorage.getItem("placebot_onboarded")
    if (!onboarded) {
      setShowOnboarding(true)
    }

    // Load saved category profile
    try {
      const saved = JSON.parse(localStorage.getItem("placebot_category_profile") || "{}")
      if (saved.caste) {
        setCategoryProfile({
          caste: saved.caste || "Open",
          domicile: saved.domicile || "Home",
          gender: saved.gender || "All",
        })
        if (saved.pwdSubCaste) setPwdSubCaste(saved.pwdSubCaste)
      }
    } catch {}
  }, [])

  // Apply dark mode class and persist preference
  useEffect(() => {
    if (!mounted) return
    if (isDark) {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
    localStorage.setItem("placebot-theme", isDark ? "dark" : "light")
  }, [isDark, mounted])

  // Persist category profile changes
  const handleCategoryChange = useCallback((profile: CategoryProfile, newPwdSub: CasteCat) => {
    setCategoryProfile(profile)
    setPwdSubCaste(newPwdSub)
    localStorage.setItem(
      "placebot_category_profile",
      JSON.stringify({ ...profile, pwdSubCaste: newPwdSub })
    )
  }, [])

  // Wrap sendMessage to always include category code
  const handleSend = useCallback(
    (content: string) => {
      sendMessage(content, categoryCode)
    },
    [sendMessage, categoryCode]
  )

  const handleQuickQuery = (query: string) => {
    handleSend(query)
  }

  const handleToggleTheme = () => {
    setIsDark(!isDark)
  }

  const handleMenuToggle = () => {
    setSidebarOpen(!sidebarOpen)
  }

  const handleCloseSidebar = () => {
    setSidebarOpen(false)
  }

  const handleOpenEligibility = useCallback(() => {
    setShowEligibility(true)
    setSidebarOpen(false)
  }, [])

  const handleOpenCostCalc = useCallback((preselected?: string[]) => {
    setCostCalcColleges(preselected || pinnedItems.map((p) => p.college))
    setShowCostCalc(true)
  }, [pinnedItems])

  // ─── Comparison tray handlers ──────────────────────────────────
  const handlePinCompare = useCallback((college: string, branch: string) => {
    setPinnedItems((prev) => {
      // If already pinned, remove it (toggle behavior)
      const existingIdx = prev.findIndex(
        (p) => p.college === college && p.branch === branch
      )
      if (existingIdx >= 0) {
        return prev.filter((_, i) => i !== existingIdx)
      }
      // Max 3 items
      if (prev.length >= MAX_PINNED) return prev
      return [...prev, { college, branch }]
    })
  }, [])

  const handleRemovePinned = useCallback((index: number) => {
    setPinnedItems((prev) => prev.filter((_, i) => i !== index))
  }, [])

  const handleClearPinned = useCallback(() => {
    setPinnedItems([])
  }, [])

  const handleOnboardingComplete = (answers: OnboardingAnswers) => {
    setShowOnboarding(false)

    // Map onboarding category answer to profile
    const caste = onboardingCategoryToCaste(answers.category)
    const newProfile: CategoryProfile = {
      caste,
      domicile: "Home",
      gender: "All",
    }
    setCategoryProfile(newProfile)
    localStorage.setItem(
      "placebot_category_profile",
      JSON.stringify({ ...newProfile, pwdSubCaste: "Open" })
    )

    // Send confirmation chip
    sendMessage(
      `Showing results for ${answers.category} · ${answers.branch}`,
      caste === "PWD"
        ? resolvePwdCode("Open")
        : resolveCategoryCode(newProfile)
    )
  }

  // Prevent flash of wrong theme
  if (!mounted) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-app-bg transition-colors duration-300">
      {/* Background Aura */}
      <BackgroundAura />

      {/* Onboarding Modal */}
      {showOnboarding && (
        <OnboardingModal onComplete={handleOnboardingComplete} />
      )}

      {/* Eligibility Panel */}
      <EligibilityPanel
        isOpen={showEligibility}
        onClose={() => setShowEligibility(false)}
        categoryCode={categoryCode}
      />

      {/* Cost Calculator */}
      <CostCalculator
        isOpen={showCostCalc}
        onClose={() => setShowCostCalc(false)}
        initialColleges={costCalcColleges}
      />

      <div className="flex flex-1 min-h-0">
        {isMobile ? (
          /* Mobile Layout */
          <main className="flex-1 flex flex-col min-w-0 relative">
            <Navbar
              isConnected={isConnected}
              onMenuToggle={handleMenuToggle} // Not strictly needed in mobile, but fine
            />
            
            {activeMobileTab === "overview" && (
              <MobileOverviewTab
                onOpenEligibility={handleOpenEligibility}
                onQuickQuery={handleQuickQuery}
                onPinCompare={handlePinCompare}
                pinnedItems={pinnedItems}
                selectedCollege={selectedMobileCollege as any}
                setSelectedCollege={(c) => setSelectedMobileCollege(c)}
                onTabChange={setActiveMobileTab}
              />
            )}

            {activeMobileTab === "compare" && (
              <div className="flex-1 overflow-y-auto px-4 pt-4 pb-[88px]">
                <h2 className="text-xl font-bold text-app-text mb-4">Comparison Tray</h2>
                {pinnedItems.length > 0 ? (
                  <ComparisonTray
                    items={pinnedItems}
                    onRemove={handleRemovePinned}
                    onClear={handleClearPinned}
                    onOpenCostCalc={handleOpenCostCalc}
                  />
                ) : (
                  <div className="text-center py-10">
                    <p className="text-sm text-app-text-muted">No colleges pinned for comparison.</p>
                    <button 
                      onClick={() => setActiveMobileTab("overview")}
                      className="mt-4 px-4 py-2 bg-primary/10 text-primary rounded-lg text-sm font-medium"
                    >
                      Browse Colleges
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeMobileTab === "chat" && (
              <div className="flex-1 flex flex-col min-h-0 pb-[72px]">
                <ChatWindow
                  messages={messages}
                  isLoading={isLoading}
                  onOpenEligibility={handleOpenEligibility}
                  categoryCode={categoryCode}
                  onPinCompare={handlePinCompare}
                  pinnedItems={pinnedItems}
                />
                
                {/* Mobile tray above input if items exist */}
                {pinnedItems.length > 0 && (
                  <ComparisonTray
                    items={pinnedItems}
                    onRemove={handleRemovePinned}
                    onClear={handleClearPinned}
                    onOpenCostCalc={handleOpenCostCalc}
                  />
                )}

                <div className="border-t border-app-border/50 bg-app-sidebar/40 backdrop-blur-sm px-4 pt-2">
                  <CategoryContextPanel
                    profile={categoryProfile}
                    pwdSubCaste={pwdSubCaste}
                    onChange={handleCategoryChange}
                  />
                </div>
                <ChatInput
                  onSend={handleSend}
                  isLoading={isLoading}
                  isStreaming={isStreaming}
                />
              </div>
            )}

            <MobileTabBar 
              activeTab={activeMobileTab} 
              onTabChange={setActiveMobileTab}
              compareCount={pinnedItems.length}
            />
          </main>
        ) : (
          /* Desktop Layout */
          <>
            <Sidebar
              onQuickQuery={handleQuickQuery}
              isDark={isDark}
              onToggleTheme={handleToggleTheme}
              isOpen={sidebarOpen}
              onClose={handleCloseSidebar}
              onOpenEligibility={handleOpenEligibility}
              onPinCompare={handlePinCompare}
              pinnedItems={pinnedItems}
              onOpenCostCalc={handleOpenCostCalc}
            />

            <main className="flex-1 flex flex-col min-w-0 relative">
              <Navbar
                isConnected={isConnected}
                onMenuToggle={handleMenuToggle}
              />
              <div className="flex-1 flex flex-col min-h-0">
                <ChatWindow
                  messages={messages}
                  isLoading={isLoading}
                  onOpenEligibility={handleOpenEligibility}
                  categoryCode={categoryCode}
                  onPinCompare={handlePinCompare}
                  pinnedItems={pinnedItems}
                />

                <ComparisonTray
                  items={pinnedItems}
                  onRemove={handleRemovePinned}
                  onClear={handleClearPinned}
                  onOpenCostCalc={handleOpenCostCalc}
                />

                <div className="border-t border-app-border/50 bg-app-sidebar/40 backdrop-blur-sm px-4 pt-3">
                  <CategoryContextPanel
                    profile={categoryProfile}
                    pwdSubCaste={pwdSubCaste}
                    onChange={handleCategoryChange}
                  />
                </div>

                <ChatInput
                  onSend={handleSend}
                  isLoading={isLoading}
                  isStreaming={isStreaming}
                />
              </div>
            </main>
          </>
        )}
      </div>

      {/* Placement Ticker - hide on mobile, show on desktop */}
      {!isMobile && <PlacementTicker />}
    </div>
  )
}
