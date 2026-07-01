import { connectDB } from "@/lib/db";
import { requireAuth, jsonOk } from "@/lib/api-helpers";
import { profileCompleteness, canApplyToJobs } from "@/lib/profile-completeness";
import { JobSeekerProfile } from "@/models/JobSeekerProfile";

export async function GET() {
  const { session, error } = await requireAuth(["job_seeker"]);
  if (error) return error;

  await connectDB();
  let profile = await JobSeekerProfile.findOne({ userId: session.sub }).lean();
  if (!profile) {
    profile = await JobSeekerProfile.create({
      userId: session.sub,
      skills: [],
      education: [],
    }).then((d) => d.toObject());
  }

  return jsonOk({
    profile,
    completeness: profileCompleteness(profile),
    canApply: canApplyToJobs(profile),
  });
}

export async function PUT(req: Request) {
  const { session, error } = await requireAuth(["job_seeker"]);
  if (error) return error;

  const body = await req.json();
  const {
    phone,
    location,
    headline,
    skills,
    experienceYears,
    experienceSummary,
    education,
  } = body as Record<string, unknown>;

  await connectDB();
  const profile = await JobSeekerProfile.findOneAndUpdate(
    { userId: session.sub },
    {
      $set: {
        ...(phone !== undefined && { phone: String(phone) }),
        ...(location !== undefined && { location: String(location) }),
        ...(headline !== undefined && { headline: String(headline) }),
        ...(skills !== undefined && {
          skills: Array.isArray(skills)
            ? skills.map(String)
            : String(skills).split(",").map((s) => s.trim()).filter(Boolean),
        }),
        ...(experienceYears !== undefined && {
          experienceYears: Number(experienceYears) || 0,
        }),
        ...(experienceSummary !== undefined && {
          experienceSummary: String(experienceSummary),
        }),
        ...(education !== undefined && { education: Array.isArray(education) ? education : [] }),
      },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  ).lean();

  return jsonOk({
    profile,
    completeness: profileCompleteness(profile),
    canApply: canApplyToJobs(profile),
  });
}
