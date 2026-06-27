/**
 * Migrate legacy "employer" role and field names to "recruiter".
 *
 * Usage:
 *   npx tsx scripts/migrate-employer-to-recruiter.ts
 */
import dotenv from "dotenv";
import path from "node:path";
import mongoose from "mongoose";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

import "../models";

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI is not set");
    process.exit(1);
  }

  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  if (!db) {
    console.error("No database connection");
    process.exit(1);
  }

  console.log("Migrating employer → recruiter…\n");

  const users = await db.collection("users").updateMany(
    { role: "employer" },
    { $set: { role: "recruiter" } }
  );
  console.log(`Users role updated: ${users.modifiedCount}`);

  const demoEmail = await db.collection("users").updateOne(
    { email: "employer@demo.jobhiringpoint.com" },
    { $set: { email: "recruiter@demo.jobhiringpoint.com", role: "recruiter" } }
  );
  if (demoEmail.modifiedCount) {
    console.log("Demo account email: employer@ → recruiter@demo.jobhiringpoint.com");
  }

  const leads = await db.collection("leads").updateMany(
    { type: "employer" },
    { $set: { type: "recruiter" } }
  );
  console.log(`Leads type updated: ${leads.modifiedCount}`);

  const jobsWithOldField = await db.collection("jobs").countDocuments({
    employerId: { $exists: true },
  });
  if (jobsWithOldField > 0) {
    await db.collection("jobs").updateMany(
      { employerId: { $exists: true } },
      [{ $set: { recruiterId: "$employerId" } }]
    );
    const unset = await db.collection("jobs").updateMany(
      { employerId: { $exists: true } },
      { $unset: { employerId: "" } }
    );
    console.log(`Jobs employerId → recruiterId: ${unset.modifiedCount}`);
  } else {
    console.log("Jobs: no employerId field to migrate");
  }

  console.log("\n✓ Migration complete.");
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
