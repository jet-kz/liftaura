// Shared (client + server) configuration for the application form.

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_FILE_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
};
export const FILE_ACCEPT = ".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png";

export type Requirement = "required" | "conditional" | "optional";

export type DocumentSlot = {
  id: string;
  label: string;
  description: string;
  requirement: Requirement;
};

export type CategoryId = "education" | "healthcare" | "business" | "community" | "other";
export type EducationLevel = "undergraduate" | "graduate";

export const CATEGORIES: { id: CategoryId; label: string; short: string; description: string }[] = [
  {
    id: "education",
    label: "Education Support",
    short: "Education",
    description: "Undergraduate and graduate scholarships, school fees and learning resources.",
  },
  {
    id: "healthcare",
    label: "Healthcare Career Opportunity Support",
    short: "Healthcare",
    description: "For nurses and other healthcare professionals seeking international opportunities, further education or career development.",
  },
  {
    id: "business",
    label: "Business Empowerment",
    short: "Business",
    description: "For applicants seeking support to start or expand a business.",
  },
  {
    id: "community",
    label: "Community Project Support",
    short: "Community",
    description: "Funding for projects that create lasting community impact.",
  },
  {
    id: "other",
    label: "Other",
    short: "Other",
    description: "Support needs that do not fit the categories above.",
  },
];

export const EDUCATION_LEVELS: { id: EducationLevel; label: string; description: string }[] = [
  {
    id: "undergraduate",
    label: "Undergraduate Scholarship",
    description: "For applicants seeking financial assistance for undergraduate studies.",
  },
  {
    id: "graduate",
    label: "Graduate Scholarship",
    description: "For applicants who have completed their first degree and are seeking support for postgraduate studies.",
  },
];

export const GENERAL_DOCUMENTS: DocumentSlot[] = [
  {
    id: "passport_photo",
    label: "Recent passport photograph",
    description: "A clear passport-sized photograph.",
    requirement: "required",
  },
  {
    id: "valid_id",
    label: "Valid means of identification",
    description: "NIN slip, voter's card, international passport or driver's licence.",
    requirement: "required",
  },
  {
    id: "proof_of_age",
    label: "Proof of age / date of birth",
    description: "Required if your date of birth is not shown on your ID (e.g. birth certificate or age declaration).",
    requirement: "conditional",
  },
];

/** Receipt for the application payment, uploaded under the bank details on the last step. */
export const PAYMENT_DOCUMENT: DocumentSlot = {
  id: "payment_proof",
  label: "Proof of payment",
  description: "Bank transfer receipt or screenshot showing the amount, date and the account you paid into.",
  requirement: "required",
};

const FINANCIAL_NEED: DocumentSlot = {
  id: "financial_need",
  label: "Statement of financial need",
  description: "Explain your financial situation and why you need support.",
  requirement: "required",
};

const CV: DocumentSlot = {
  id: "cv",
  label: "Curriculum Vitae (CV)",
  description: "Your up-to-date CV.",
  requirement: "required",
};

export const CATEGORY_DOCUMENTS: Record<string, DocumentSlot[]> = {
  "education:undergraduate": [
    { id: "waec_neco", label: "WAEC or NECO result", description: "Your O'level result.", requirement: "required" },
    { id: "jamb", label: "JAMB result / UTME result", description: "Your JAMB / UTME result slip.", requirement: "required" },
    { id: "admission_letter", label: "Admission letter", description: "If you have already been admitted.", requirement: "conditional" },
    { id: "school_id", label: "School identification card", description: "If you are currently enrolled.", requirement: "conditional" },
    { id: "current_result", label: "Current academic result / transcript", description: "If you are already in school.", requirement: "conditional" },
    FINANCIAL_NEED,
    { id: "personal_statement", label: "Personal statement", description: "Explain why you deserve the scholarship.", requirement: "required" },
  ],
  "education:graduate": [
    { id: "degree_certificate", label: "Bachelor's degree certificate or statement of result", description: "Your first-degree certificate or statement of result.", requirement: "required" },
    { id: "transcript", label: "Academic transcript", description: "Your undergraduate transcript.", requirement: "required" },
    { id: "pg_admission", label: "Admission letter or proof of application", description: "For your postgraduate studies.", requirement: "required" },
    CV,
    { id: "personal_statement", label: "Personal statement / motivation letter", description: "Tell us about your goals and motivation.", requirement: "required" },
    FINANCIAL_NEED,
  ],
  healthcare: [
    { id: "qualification", label: "Nursing or healthcare qualification certificate", description: "Your professional qualification.", requirement: "required" },
    { id: "practising_licence", label: "Professional practising licence", description: "Where applicable.", requirement: "conditional" },
    CV,
    { id: "experience", label: "Evidence of clinical or professional experience", description: "Letters of employment, attestation or similar.", requirement: "required" },
    { id: "personal_statement", label: "Personal statement", description: "Describe your career goals.", requirement: "required" },
    { ...FINANCIAL_NEED, description: "If financial assistance is requested.", requirement: "conditional" },
  ],
  business: [
    { id: "business_plan", label: "Business proposal or business plan", description: "Outline what you want to start or expand.", requirement: "required" },
    { id: "business_profile", label: "Business profile / description of business idea", description: "A short description of the business.", requirement: "required" },
    { id: "budget", label: "Estimated budget", description: "Show how the support will be used.", requirement: "required" },
    { id: "impact_statement", label: "Statement of expected impact", description: "Explain the expected impact of the support.", requirement: "required" },
  ],
  community: [
    { id: "project_proposal", label: "Project proposal", description: "Describe the project and the community it serves.", requirement: "required" },
    { id: "budget", label: "Estimated budget", description: "Show how the support will be used.", requirement: "required" },
    { id: "support_letter", label: "Community support letter", description: "From a community leader or organisation, if available.", requirement: "optional" },
    { id: "project_photos", label: "Photographs of the project area", description: "If available.", requirement: "optional" },
  ],
  other: [
    { id: "supporting_statement", label: "Detailed statement", description: "Explain your need in detail.", requirement: "required" },
    { id: "supporting_evidence", label: "Supporting evidence", description: "Any document that supports your application.", requirement: "optional" },
  ],
};

export function categoryKey(category: string, educationLevel?: string | null) {
  return category === "education" ? `education:${educationLevel ?? ""}` : category;
}

/** Category-specific documents only (general documents are separate). */
export function getCategoryDocuments(category: string, educationLevel?: string | null): DocumentSlot[] {
  return CATEGORY_DOCUMENTS[categoryKey(category, educationLevel)] ?? [];
}

export function getAllDocuments(category: string, educationLevel?: string | null): DocumentSlot[] {
  return [...GENERAL_DOCUMENTS, ...getCategoryDocuments(category, educationLevel), PAYMENT_DOCUMENT];
}

export function categoryLabel(category: string, educationLevel?: string | null, otherCategory?: string | null) {
  const cat = CATEGORIES.find((c) => c.id === category);
  if (!cat) return category;
  if (category === "education") {
    const lvl = EDUCATION_LEVELS.find((l) => l.id === educationLevel);
    return lvl ? `${cat.label} — ${lvl.label}` : cat.label;
  }
  if (category === "other" && otherCategory) return `Other — ${otherCategory}`;
  return cat.label;
}

export const APPLICATION_STATUSES = [
  { id: "new", label: "New" },
  { id: "under_review", label: "Under review" },
  { id: "shortlisted", label: "Shortlisted" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Not successful" },
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number]["id"];

export function statusLabel(status: string) {
  return APPLICATION_STATUSES.find((s) => s.id === status)?.label ?? status;
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Text answers collected by the form (keys + labels), used by the server, emails and admin. */
export const ANSWER_FIELDS = [
  { key: "aboutSelf", label: "About the applicant", section: "Background" },
  { key: "goals", label: "Goals and aspirations", section: "Background" },
  { key: "challenges", label: "Current challenges", section: "Background" },
  { key: "specificSupport", label: "Specific support requested", section: "Support request" },
  { key: "supportHelp", label: "How the support will help", section: "Support request" },
  { key: "impact", label: "Expected impact", section: "Support request" },
  { key: "whySelected", label: "Why they should be selected", section: "Merit assessment" },
  { key: "stepsTaken", label: "Steps already taken", section: "Merit assessment" },
] as const;

export const SITE = {
  name: "Liftaura Initiative",
  email: "liftaurainitiative@gmail.com",
  phone: "08089842759",
  location: "Delta State, Nigeria",
  /** Bank account shown on the application form's final step. */
  payment: {
    accountNumber: "3002198013",
    accountName: "Amjuunique",
    bankName: "The Liftaura Initiative Concept", // TODO: add bank name
  },
};
