// ─── CAP Category Code Mapping ────────────────────────────────────
// gender: General=G, Ladies=L | domicile: Home=H, Other=O
// caste: Open, OBC, SC, ST, EWS, PWD

export type CasteCat = "Open" | "OBC" | "SC" | "ST" | "EWS" | "PWD"
export type Domicile = "Home" | "Other"
export type GenderSeat = "All" | "Ladies"

export interface CategoryProfile {
  caste: CasteCat
  domicile: Domicile
  gender: GenderSeat
}

// Human-readable labels for display
export const CASTE_OPTIONS: { value: CasteCat; label: string }[] = [
  { value: "Open", label: "Open" },
  { value: "OBC", label: "OBC" },
  { value: "SC", label: "SC" },
  { value: "ST", label: "ST" },
  { value: "EWS", label: "EWS" },
  { value: "PWD", label: "PWD" },
]

export const DOMICILE_OPTIONS: { value: Domicile; label: string }[] = [
  { value: "Home", label: "Maharashtra (Home)" },
  { value: "Other", label: "Other state" },
]

export const GENDER_OPTIONS: { value: GenderSeat; label: string }[] = [
  { value: "All", label: "All seats" },
  { value: "Ladies", label: "Ladies seats only" },
]

// CAP Category code → human-readable name
export const CATEGORY_CODE_NAMES: Record<string, string> = {
  GOPENH: "Open · General · Home",
  LOPENH: "Open · Ladies · Home",
  GOPENO: "Open · General · Other",
  LOPENO: "Open · Ladies · Other",
  EWS: "EWS · General · Home",
  GOBCH: "OBC · General · Home",
  LOBCH: "OBC · Ladies · Home",
  GOBCO: "OBC · General · Other",
  LOBCO: "OBC · Ladies · Other",
  GSCH: "SC · General · Home",
  LSCH: "SC · Ladies · Home",
  GSCO: "SC · General · Other",
  LSCO: "SC · Ladies · Other",
  GSTH: "ST · General · Home",
  LSTH: "ST · Ladies · Home",
  GSTO: "ST · General · Other",
  LSTO: "ST · Ladies · Other",
  PWDOPENH: "PWD · Open · Home",
  PWDOBCH: "PWD · OBC · Home",
  PWDSCH: "PWD · SC · Home",
}

/**
 * Resolves a CategoryProfile to the CAP category_code.
 * Special rules:
 * - EWS → always "EWS" (only General + Home exists)
 * - PWD → PWDOPENH / PWDOBCH / PWDSCH (only Home, only Open/OBC/SC)
 * - Otherwise → G/L + caste abbreviation + H/O
 */
export function resolveCategoryCode(profile: CategoryProfile): string {
  const { caste, domicile, gender } = profile

  // EWS: single code, no gender/domicile variation
  if (caste === "EWS") return "EWS"

  // PWD: only Home domicile, no gender split, needs sub-caste
  // Default to PWDOPENH if caste=PWD (user picks sub-caste separately in future)
  // For now map: PWD uses Open as default sub-caste
  if (caste === "PWD") return "PWDOPENH"

  const genderPrefix = gender === "Ladies" ? "L" : "G"
  const domicileSuffix = domicile === "Home" ? "H" : "O"

  // Caste abbreviation used in codes
  const casteMap: Record<string, string> = {
    Open: "OPEN",
    OBC: "OBC",
    SC: "SC",
    ST: "ST",
  }

  const casteCode = casteMap[caste] || "OPEN"
  return `${genderPrefix}${casteCode}${domicileSuffix}`
}

/**
 * Checks whether domicile/gender selectors should be locked for the given caste.
 */
export function getCasteConstraints(caste: CasteCat): {
  domicileLocked: Domicile | null
  genderLocked: GenderSeat | null
  pwdSubCastes?: CasteCat[]
} {
  if (caste === "EWS") {
    return { domicileLocked: "Home", genderLocked: "All" }
  }
  if (caste === "PWD") {
    return {
      domicileLocked: "Home",
      genderLocked: "All",
      pwdSubCastes: ["Open", "OBC", "SC"],
    }
  }
  return { domicileLocked: null, genderLocked: null }
}

/**
 * Resolve PWD sub-caste codes
 */
export function resolvePwdCode(subCaste: CasteCat): string {
  const map: Record<string, string> = {
    Open: "PWDOPENH",
    OBC: "PWDOBCH",
    SC: "PWDSCH",
  }
  return map[subCaste] || "PWDOPENH"
}

/**
 * Convert onboarding category string to a CasteCat
 */
export function onboardingCategoryToCaste(category: string): CasteCat {
  const map: Record<string, CasteCat> = {
    "Open (General)": "Open",
    "OBC": "OBC",
    "SC / ST": "SC",
    "EWS": "EWS",
    "PWD": "PWD",
  }
  return map[category] || "Open"
}

/**
 * Get a compact label for the collapsed panel
 */
export function getCompactLabel(profile: CategoryProfile, categoryCode: string): string {
  if (profile.caste === "EWS") return "EWS"
  if (profile.caste === "PWD") return `PWD · ${CATEGORY_CODE_NAMES[categoryCode]?.split(" · ")[1] || "Open"}`
  
  const parts: string[] = [profile.caste]
  parts.push(profile.domicile === "Home" ? "Home" : "Other")
  if (profile.gender === "Ladies") parts.push("Ladies")
  return parts.join(" · ")
}
