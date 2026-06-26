import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/marketing/ContentPage";

export const metadata: Metadata = { title: "Salaries" };

const SALARY_GUIDE = [
  { role: "Software Engineer", exp: "0–2 yrs", range: "₹4 – 12 LPA" },
  { role: "Software Engineer", exp: "3–5 yrs", range: "₹12 – 22 LPA" },
  { role: "Product Manager", exp: "3–5 yrs", range: "₹18 – 35 LPA" },
  { role: "Data Analyst", exp: "1–3 yrs", range: "₹5 – 14 LPA" },
  { role: "HR Executive", exp: "2–4 yrs", range: "₹4 – 10 LPA" },
  { role: "Digital Marketing", exp: "2–5 yrs", range: "₹5 – 15 LPA" },
];

export default function SalariesPage() {
  return (
    <ContentPage
      title="Salary Insights"
      subtitle="Indicative salary ranges across roles in India — explore jobs for live offers."
    >
      <div className="not-prose overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-brand-50 text-slate-700">
            <tr>
              <th className="px-4 py-3 font-semibold">Role</th>
              <th className="px-4 py-3 font-semibold">Experience</th>
              <th className="px-4 py-3 font-semibold">Salary range</th>
            </tr>
          </thead>
          <tbody>
            {SALARY_GUIDE.map((row) => (
              <tr key={`${row.role}-${row.exp}`} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium">{row.role}</td>
                <td className="px-4 py-3 text-slate-600">{row.exp}</td>
                <td className="px-4 py-3 text-brand font-semibold">{row.range}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-6 text-sm text-slate-500">
        Ranges are estimates. Actual offers depend on company, location, and skills.{" "}
        <Link href="/jobs">Browse live job salaries →</Link>
      </p>
    </ContentPage>
  );
}
