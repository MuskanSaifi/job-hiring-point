export const DEFAULT_COUNTRY = "India";

export const COUNTRY_OPTIONS = [
  "India",
  "United States",
  "United Arab Emirates",
  "United Kingdom",
  "Canada",
  "Singapore",
  "Australia",
  "Other",
] as const;

/** Major Indian states/UTs with common job-market cities */
export const INDIA_STATES: Record<string, readonly string[]> = {
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur", "Tirupati"],
  "Assam": ["Guwahati", "Dibrugarh"],
  Bihar: ["Patna", "Gaya"],
  Chandigarh: ["Chandigarh"],
  Chhattisgarh: ["Raipur", "Bhilai"],
  Delhi: ["New Delhi", "Delhi NCR"],
  Goa: ["Panaji", "Margao"],
  Gujarat: ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Gandhinagar"],
  Haryana: ["Gurgaon", "Faridabad", "Panipat"],
  "Himachal Pradesh": ["Shimla", "Dharamshala"],
  Jharkhand: ["Ranchi", "Jamshedpur"],
  Karnataka: ["Bangalore", "Mysore", "Mangalore", "Hubli"],
  Kerala: ["Kochi", "Thiruvananthapuram", "Kozhikode"],
  "Madhya Pradesh": ["Indore", "Bhopal", "Gwalior", "Jabalpur"],
  Maharashtra: ["Mumbai", "Pune", "Nagpur", "Nashik", "Thane"],
  Odisha: ["Bhubaneswar", "Cuttack"],
  Punjab: ["Chandigarh", "Ludhiana", "Amritsar", "Mohali"],
  Rajasthan: ["Jaipur", "Jodhpur", "Udaipur", "Kota"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Trichy"],
  Telangana: ["Hyderabad", "Warangal"],
  "Uttar Pradesh": ["Lucknow", "Noida", "Ghaziabad", "Kanpur", "Varanasi"],
  Uttarakhand: ["Dehradun", "Haridwar"],
  "West Bengal": ["Kolkata", "Siliguri", "Howrah"],
  Remote: ["Remote / Work from home"],
};

export const INDIA_STATE_NAMES = Object.keys(INDIA_STATES);

export type LocationParts = {
  country: string;
  state: string;
  city: string;
};

export function formatLocation(parts: LocationParts): string {
  const country = parts.country.trim() || DEFAULT_COUNTRY;
  const state = parts.state.trim();
  const city = parts.city.trim();

  if (city.toLowerCase().includes("remote")) {
    return country === DEFAULT_COUNTRY ? "Remote, India" : `Remote, ${country}`;
  }

  if (city && state && country) return `${city}, ${state}, ${country}`;
  if (city && country) return `${city}, ${country}`;
  if (city) return city;
  return "";
}

function findStateForCity(city: string): string {
  const needle = city.toLowerCase();
  for (const [state, cities] of Object.entries(INDIA_STATES)) {
    if (cities.some((c) => c.toLowerCase() === needle || needle.includes(c.toLowerCase()))) {
      return state;
    }
  }
  return "";
}

export function parseLocation(location?: string | null): LocationParts {
  const empty: LocationParts = { country: DEFAULT_COUNTRY, state: "", city: "" };
  if (!location?.trim()) return empty;

  const raw = location.trim();
  if (raw.toLowerCase().startsWith("remote")) {
    return { country: DEFAULT_COUNTRY, state: "Remote", city: "Remote / Work from home" };
  }

  const parts = raw.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length >= 3) {
    return { city: parts[0], state: parts[1], country: parts[2] };
  }
  if (parts.length === 2) {
    const knownCountries = COUNTRY_OPTIONS.filter((c) => c !== "Other") as readonly string[];
    if (knownCountries.includes(parts[1])) {
      return { city: parts[0], state: findStateForCity(parts[0]), country: parts[1] };
    }
    return { city: parts[0], state: parts[1], country: DEFAULT_COUNTRY };
  }
  if (parts.length === 1) {
    return {
      city: parts[0],
      state: findStateForCity(parts[0]),
      country: DEFAULT_COUNTRY,
    };
  }
  return empty;
}

export function citiesForState(state: string): string[] {
  return [...(INDIA_STATES[state] ?? [])];
}
