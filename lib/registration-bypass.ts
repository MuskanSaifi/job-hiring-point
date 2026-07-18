/** @deprecated Use registration-bypass.service async helpers */
export function isRegistrationBypassEnabled() {
  if (process.env.REGISTRATION_BYPASS_ENABLED === "true") return true;
  if (process.env.NODE_ENV === "development") return true;
  return false;
}

export {
  getBypassSettingsView,
  isRegistrationBypassActive,
  isRegistrationBypassOtp,
  updateBypassSettings,
  invalidateBypassSettingsCache,
  type BypassSettingsView,
} from "@/services/registration-bypass.service";
