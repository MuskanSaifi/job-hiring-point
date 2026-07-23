"use client";

import { MapPin } from "lucide-react";
import { dashboardInput } from "@/components/dashboard/DashboardUI";
import { POPULAR_LOCATIONS } from "@/lib/profile-form-options";
import {
  COUNTRY_OPTIONS,
  DEFAULT_COUNTRY,
  citiesForState,
  formatLocation,
  INDIA_STATE_NAMES,
  type LocationParts,
} from "@/lib/profile-location";
import { SearchableSelect } from "@/components/seeker/SearchableSelect";

type Props = {
  value: LocationParts;
  onChange: (parts: LocationParts) => void;
};

/** Home address — city, state, country (not job preferences). */
export function LocationPicker({ value, onChange }: Props) {
  const isIndia = value.country === DEFAULT_COUNTRY;
  const cities = value.state ? citiesForState(value.state) : [];
  const preview = formatLocation(value);

  return (
    <div className="space-y-4 rounded-xl border border-slate-100 bg-slate-50/50 p-4">
      <div>
        <p className="text-sm font-semibold text-slate-800">Where you live</p>
        <p className="mt-0.5 text-xs text-slate-500">
          Your city, state & country — job area preferences are separate below
        </p>
      </div>

      <div>
        <p className="mb-2 text-xs font-medium text-slate-500">Quick pick</p>
        <div className="flex flex-wrap gap-2">
          {POPULAR_LOCATIONS.filter((loc) => loc.parts.country === "India").map((loc) => {
            const active = value.city === loc.parts.city && value.state === loc.parts.state;
            return (
              <button
                key={loc.label}
                type="button"
                onClick={() => onChange(loc.parts)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-brand bg-brand text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-brand-light"
                }`}
              >
                {loc.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm sm:col-span-2">
          <span className="font-medium text-slate-700">Country</span>
          <select
            value={value.country || DEFAULT_COUNTRY}
            onChange={(e) => onChange({ country: e.target.value, state: "", city: "" })}
            className={dashboardInput}
          >
            {COUNTRY_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        {isIndia ? (
          <>
            <SearchableSelect
              label="State / UT"
              placeholder="Search state…"
              value={value.state}
              options={INDIA_STATE_NAMES}
              onChange={(state) => onChange({ ...value, country: DEFAULT_COUNTRY, state, city: "" })}
            />
            <SearchableSelect
              label="City"
              placeholder={value.state ? "Search city…" : "Select state first"}
              value={value.city}
              options={cities}
              disabled={!value.state}
              allowCustom
              onChange={(city) => onChange({ ...value, country: DEFAULT_COUNTRY, city })}
            />
          </>
        ) : (
          <>
            <label className="block text-sm">
              <span className="font-medium text-slate-700">State / Region</span>
              <input
                value={value.state}
                onChange={(e) => onChange({ ...value, state: e.target.value })}
                placeholder="State or region"
                className={dashboardInput}
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-slate-700">City</span>
              <input
                value={value.city}
                onChange={(e) => onChange({ ...value, city: e.target.value })}
                placeholder="City"
                className={dashboardInput}
              />
            </label>
          </>
        )}
      </div>

      {preview ? (
        <div className="flex items-center gap-2 text-sm text-emerald-800">
          <MapPin className="size-4 shrink-0" />
          <span>
            Saved as: <strong>{preview}</strong>
          </span>
        </div>
      ) : null}
    </div>
  );
}
