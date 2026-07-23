"use client";

import { useMemo } from "react";
import { MapPin } from "lucide-react";
import { dashboardInput } from "@/components/dashboard/DashboardUI";
import {
  COUNTRY_OPTIONS,
  DEFAULT_COUNTRY,
  citiesForState,
  formatLocation,
  INDIA_STATE_NAMES,
  type LocationParts,
} from "@/lib/profile-location";

type Props = {
  value: LocationParts;
  onChange: (parts: LocationParts) => void;
};

export function LocationPicker({ value, onChange }: Props) {
  const isIndia = value.country === DEFAULT_COUNTRY;
  const cities = useMemo(
    () => (value.state ? citiesForState(value.state) : []),
    [value.state]
  );

  const preview = formatLocation(value);

  return (
    <div className="space-y-4 rounded-xl border border-slate-100 bg-slate-50/80 p-4">
      <div className="flex items-start gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-light">
          <MapPin className="size-4" />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-800">Where are you based?</p>
          <p className="text-xs text-slate-500">Country defaults to India — pick state & city</p>
        </div>
      </div>

      <label className="block text-sm">
        <span className="font-medium text-slate-700">Country</span>
        <select
          value={value.country}
          onChange={(e) =>
            onChange({
              country: e.target.value,
              state: "",
              city: "",
            })
          }
          className={dashboardInput}
        >
          {COUNTRY_OPTIONS.map((c) => (
            <option key={c} value={c === "Other" ? "Other" : c}>
              {c}
            </option>
          ))}
        </select>
      </label>

      {isIndia ? (
        <>
          <label className="block text-sm">
            <span className="font-medium text-slate-700">State / UT</span>
            <select
              value={value.state}
              onChange={(e) =>
                onChange({
                  ...value,
                  state: e.target.value,
                  city: "",
                })
              }
              className={dashboardInput}
            >
              <option value="">Select state</option>
              {INDIA_STATE_NAMES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            <span className="font-medium text-slate-700">City</span>
            <select
              value={value.city}
              disabled={!value.state}
              onChange={(e) => onChange({ ...value, city: e.target.value })}
              className={dashboardInput}
            >
              <option value="">{value.state ? "Select city" : "Select state first"}</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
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

      {preview ? (
        <p className="rounded-lg bg-white px-3 py-2 text-xs text-slate-600 ring-1 ring-slate-200">
          Saved as: <span className="font-semibold text-brand">{preview}</span>
        </p>
      ) : null}
    </div>
  );
}
