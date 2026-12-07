import { jobs as staticJobs, type Job, type JobType } from "@/data/jobs";

export const KIA_ISMS_BASE_URL =
  process.env.KIA_ISMS_URL ?? "https://www.kia-isms.kiastartupconsult.com";

export type KiaIsmJobOpportunity = {
  reference_code: string;
  country: string;
  city?: string | null;
  employer_name?: string | null;
  job_title: string;
  sector: string;
  job_description?: string | null;
  employment_type?: string | null;
  gender_requirement?: string | null;
  minimum_age?: number | null;
  maximum_age?: number | null;
  education_requirement?: string | null;
  experience_required_type?: string | null;
  years_experience_required?: number | null;
  license_required?: boolean | null;
  license_type?: string | null;
  pcc_required?: boolean | null;
  salary_minimum?: string | number | null;
  salary_maximum?: string | number | null;
  salary_currency?: string | null;
  salary_period?: string | null;
  food_provided?: boolean | null;
  accommodation_provided?: boolean | null;
  transportation_provided?: boolean | null;
  medical_insurance?: boolean | null;
  contract_duration?: string | null;
  opportunity_status?: string | null;
};

export type KiaIsmStudyProgramme = {
  reference_code: string;
  country: string;
  city?: string | null;
  institution_name: string;
  institution_type?: string | null;
  program_name: string;
  field_of_study?: string | null;
  qualification_level?: string | null;
  duration?: string | null;
  tuition_fee?: string | number | null;
  currency?: string | null;
  intake_period?: string | null;
  scholarship_available?: boolean | null;
  scholarship_details?: string | null;
  accommodation_available?: boolean | null;
  entry_requirements?: string | null;
  english_requirement?: string | null;
  status?: string | null;
};

export type KiaIsmCatalogResponse = {
  ok: boolean;
  updated_at?: string;
  open_jobs_count?: number;
  active_study_programmes_count?: number;
  job_opportunities?: KiaIsmJobOpportunity[];
  study_programmes?: KiaIsmStudyProgramme[];
};

const countryFlags: Record<string, string> = {
  "United Arab Emirates": "🇦🇪",
  UAE: "🇦🇪",
  "Saudi Arabia": "🇸🇦",
  Qatar: "🇶🇦",
  Germany: "🇩🇪",
  Poland: "🇵🇱",
  Lithuania: "🇱🇹",
  "Czech Republic": "🇨🇿",
  Serbia: "🇷🇸",
  Hungary: "🇭🇺",
  Finland: "🇫🇮",
  Latvia: "🇱🇻",
  Portugal: "🇵🇹",
  "United Kingdom": "🇬🇧",
  Canada: "🇨🇦",
};

function normalizeSector(rawSector: string): string {
  const s = rawSector.toLowerCase();
  if (s.includes("driver") || s.includes("logistics") || s.includes("delivery")) {
    return "Logistics & Transport";
  }
  if (s.includes("security") || s.includes("hospitality") || s.includes("food") || s.includes("retail")) {
    return "Hospitality & Care";
  }
  if (s.includes("clean") || s.includes("housekeep") || s.includes("domestic")) {
    return "Domestic & Cleaning";
  }
  if (s.includes("construct") || s.includes("trade") || s.includes("plumb") || s.includes("electr")) {
    return "Construction & Trades";
  }
  if (s.includes("health") || s.includes("nurse") || s.includes("care")) {
    return "Healthcare Support";
  }
  return rawSector || "Hospitality & Care";
}

function pickJobImage(item: KiaIsmJobOpportunity): string {
  const text = `${item.job_title} ${item.sector} ${item.country}`.toLowerCase();
  if (text.includes("aviation") || text.includes("airport")) return "/images/Airport view.png";
  if (text.includes("trailer") || text.includes("long haul") || text.includes("truck")) {
    return "/images/germany-truck-highway.jpg";
  }
  if (text.includes("delivery") || text.includes("rider") || text.includes("car delivery")) {
    return "/images/UAE.png";
  }
  if (text.includes("security")) return "/images/Beautiful Dubai.png";
  if (text.includes("chef") || text.includes("bar") || text.includes("kitchen") || text.includes("room attendant")) {
    return "/images/Dubai visit.png";
  }
  if (text.includes("warehouse") || text.includes("loading") || text.includes("packaging")) {
    return "/images/work abroad (3).png";
  }
  if (text.includes("clean") || text.includes("housekeep")) {
    return "/images/Cleaning (2).png";
  }
  return "/images/Dubai here we come.png";
}

function formatSalary(item: KiaIsmJobOpportunity): string | undefined {
  const min = item.salary_minimum != null ? Number(item.salary_minimum) : NaN;
  const max = item.salary_maximum != null ? Number(item.salary_maximum) : NaN;
  const currency = item.salary_currency || "AED";
  const period = (item.salary_period || "Monthly").toLowerCase().replace("ly", "");

  if (Number.isNaN(min) && Number.isNaN(max)) return undefined;
  const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
  if (!Number.isNaN(min) && !Number.isNaN(max) && min !== max) {
    return `${currency} ${fmt(min)} – ${fmt(max)} / ${period}`;
  }
  const val = !Number.isNaN(min) ? min : max;
  return `${currency} ${fmt(val)} / ${period}`;
}

function slugifyCatalogJob(item: KiaIsmJobOpportunity): string {
  const cleanTitle = item.job_title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  return `${item.reference_code.toLowerCase()}-${cleanTitle}`;
}

export function mapKiaIsmJobToJob(item: KiaIsmJobOpportunity): Job {
  const requirements: string[] = [];
  if (item.minimum_age || item.maximum_age) {
    requirements.push(`Age ${item.minimum_age ?? 18}–${item.maximum_age ?? 50} years (${item.gender_requirement ?? "Any"})`);
  }
  if (item.education_requirement) {
    requirements.push(`Minimum education: ${item.education_requirement}`);
  }
  if (item.experience_required_type && item.experience_required_type !== "Not Required") {
    const yrs = item.years_experience_required ? `${item.years_experience_required}+ years` : "Prior";
    requirements.push(`${yrs} experience (${item.experience_required_type})`);
  }
  if (item.license_required) {
    requirements.push(`Valid driving licence required${item.license_type ? `: ${item.license_type}` : ""}`);
  }
  if (item.pcc_required) {
    requirements.push("Ghana Police CID clearance certificate required");
  }
  requirements.push("Valid international passport");

  const benefits: string[] = [];
  const salary = formatSalary(item);
  if (salary) benefits.push(`Compensation: ${salary}`);
  if (item.contract_duration) benefits.push(`Contract duration: ${item.contract_duration}`);
  if (item.accommodation_provided) benefits.push("Employer-provided accommodation");
  if (item.food_provided) benefits.push("Meals / food provided on duty");
  if (item.transportation_provided) benefits.push("Staff work transportation provided");
  if (item.medical_insurance) benefits.push("Employer medical insurance coverage");
  if (benefits.length === 1 && item.employer_name) {
    benefits.push(`Direct verified employer mandate (${item.employer_name})`);
  }

  const terms: { label: string; value: string }[] = [
    { label: "Reference Code", value: item.reference_code },
    { label: "Location", value: item.city ? `${item.city}, ${item.country}` : item.country },
    { label: "Gender", value: item.gender_requirement ?? "Any" },
    { label: "Contract Duration", value: item.contract_duration ?? "Standard contract" },
    { label: "Accommodation", value: item.accommodation_provided ? "Provided by employer" : "Ask advisor for terms" },
    { label: "Food / Meals", value: item.food_provided ? "Provided by employer" : "Not specified" },
    { label: "Police Clearance (PCC)", value: item.pcc_required ? "Mandatory" : "Standard vetting" },
  ];

  const empType = (item.employment_type ?? "").toLowerCase();
  const type: JobType = empType.includes("contract")
    ? "contract"
    : empType.includes("part")
      ? "part-time"
      : "full-time";

  return {
    slug: slugifyCatalogJob(item),
    referenceCode: item.reference_code,
    country: item.country,
    countryFlagEmoji: countryFlags[item.country] ?? "🌍",
    title: `${item.job_title} — ${item.city ? `${item.city}, ` : ""}${item.country}`,
    sector: normalizeSector(item.sector),
    type,
    salary,
    location: item.city ? `${item.city}, ${item.country}` : item.country,
    description:
      item.job_description ??
      `Verified overseas placement opportunity (${item.reference_code}) in ${item.country}.`,
    requirements,
    benefits,
    terms,
    status: item.opportunity_status === "ACTIVE" ? "open" : "upcoming",
    featured: item.reference_code === "JOB-000001" || item.reference_code === "JOB-000006",
    image: pickJobImage(item),
  };
}

export async function fetchKiaIsmCatalog(): Promise<KiaIsmCatalogResponse | null> {
  try {
    const res = await fetch(`${KIA_ISMS_BASE_URL}/api/public/catalog`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as KiaIsmCatalogResponse;
    return data?.ok ? data : null;
  } catch {
    return null;
  }
}

export async function getAllJobs(): Promise<{ jobs: Job[]; fromLiveCatalog: boolean }> {
  const catalog = await fetchKiaIsmCatalog();
  if (!catalog?.job_opportunities || catalog.job_opportunities.length === 0) {
    return { jobs: staticJobs, fromLiveCatalog: false };
  }

  const liveJobs = catalog.job_opportunities.map(mapKiaIsmJobToJob);
  const liveSlugs = new Set(liveJobs.map((j) => j.slug));

  // When live KIA-ISMS GCC jobs are active, replace older static dubai-* summary cards to avoid duplicates
  const merged = [
    ...staticJobs.filter((j) => !liveSlugs.has(j.slug) && !j.slug.startsWith("dubai-")),
    ...liveJobs,
  ];

  return { jobs: merged, fromLiveCatalog: true };
}

export async function getJobBySlug(slug: string): Promise<Job | undefined> {
  const staticHit = staticJobs.find((j) => j.slug === slug);
  if (staticHit) return staticHit;

  const { jobs } = await getAllJobs();
  return jobs.find((j) => j.slug === slug || j.referenceCode?.toLowerCase() === slug.toLowerCase());
}
