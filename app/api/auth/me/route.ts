import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { getSession } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api-helpers";
import { toPublicUser } from "@/lib/user-public";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return jsonOk({ user: null });
    }

    await connectDB();
    const user = await User.findById(session.sub).lean();
    if (!user || !user.isActive) {
      return jsonOk({ user: null });
    }

    return jsonOk({
      user: toPublicUser(user),
    });
  } catch (e) {
    console.error(e);
    return jsonError("Server error", 500);
  }
}
