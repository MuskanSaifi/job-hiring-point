import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { profileCompleteness, canApplyToJobs } from "@/lib/profile-completeness";
import { buildProfileUpdate } from "@/lib/profile-update";
import {
  jobPreferencesCompleteness,
  normalizeJobPreferences,
} from "@/lib/job-preferences-options";
import { parseJsonBody, seekerProfileUpdateSchema } from "@/lib/validation/request";
import { JobSeekerProfile } from "@/models/JobSeekerProfile";
import { User } from "@/models/User";

async function ensureProfile(userId: string, authPhone?: string | null) {
  let profile = await JobSeekerProfile.findOne({ userId }).lean();
  if (!profile) {
    profile = await JobSeekerProfile.create({
      userId,
      phone: authPhone ?? undefined,
      skills: [],
      education: [],
    }).then((d) => d.toObject());
  } else if (!profile.phone?.trim() && authPhone) {
    profile = await JobSeekerProfile.findOneAndUpdate(
      { userId },
      { $set: { phone: authPhone } },
      { new: true }
    ).lean();
  }
  return profile;
}

export async function GET() {
  const { session, error } = await requireAuth(["job_seeker"]);
  if (error) return error;

  await connectDB();
  const user = await User.findById(session.sub).select("phone").lean();
  const profile = await ensureProfile(session.sub, user?.phone ?? null);

  return jsonOk({
    profile,
    completeness: profileCompleteness(profile),
    canApply: canApplyToJobs(profile),
    preferencesCompleteness: jobPreferencesCompleteness(
      normalizeJobPreferences(profile.jobPreferences as Parameters<typeof normalizeJobPreferences>[0])
    ),
  });
}

export async function PUT(req: Request) {
  const { session, error } = await requireAuth(["job_seeker"]);
  if (error) return error;

  const parsed = await parseJsonBody(req, seekerProfileUpdateSchema);
  if (!parsed.ok) return parsed.response;

  await connectDB();
  const user = await User.findById(session.sub).select("phone").lean();
  const update = buildProfileUpdate(parsed.data, user?.phone ?? null);

  const profile = await JobSeekerProfile.findOneAndUpdate(
    { userId: session.sub },
    { $set: update },
    { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true }
  ).lean();

  if (update.phone !== undefined && typeof update.phone === "string" && update.phone) {
    const normalized = update.phone;
    const taken = await User.findOne({
      phone: normalized,
      _id: { $ne: session.sub },
    });
    if (!taken) {
      await User.findByIdAndUpdate(session.sub, { $set: { phone: normalized, phoneVerified: true } });
    }
  }

  if (!profile) {
    return jsonError("Could not save profile", 500);
  }

  return jsonOk({
    profile,
    completeness: profileCompleteness(profile),
    canApply: canApplyToJobs(profile),
    preferencesCompleteness: jobPreferencesCompleteness(
      normalizeJobPreferences(profile.jobPreferences as Parameters<typeof normalizeJobPreferences>[0])
    ),
  });
}
