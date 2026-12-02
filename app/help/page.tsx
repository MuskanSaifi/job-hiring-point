import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/marketing/ContentPage";

export const metadata: Metadata = {
  title: "Help Center",
  description: "Help for the Job Hiring Point website and mobile app.",
};

const FAQ = [
  {
    q: "How do I apply for a job?",
    a: "Create a job seeker account, complete your profile, upload a resume, then open a job and tap Apply.",
  },
  {
    q: "How do I sign in on the app?",
    a: "Choose Job Seeker or Recruiter. A one-time code is sent only when you enter a mobile number. To sign in with email, use your password.",
  },
  {
    q: "I forgot my password. What should I do?",
    a: "On the website, open Forgot password and set a new one from the email we send. Mobile sign-in still uses the SMS code.",
  },
  {
    q: "How do recruiters post a job?",
    a: "Register as a recruiter, add your company name, then open Post a job. The listing is visible after it is saved.",
  },
  {
    q: "How do job alerts work?",
    a: "Save keywords and a city. We notify you when a new job matches. Manage alerts from Job alerts in the app or the seeker dashboard on the website.",
  },
  {
    q: "Is Job Hiring Point free for job seekers?",
    a: "Yes. Job seekers can search, apply, save jobs, and message about an application without paying. Recruiter plans are managed on the website.",
  },
  {
    q: "How do I report a job or a message?",
    a: "In the app, tap the flag on the job page or inside the chat. On the website, submit the grievance form and choose fraud, harassment, or privacy. We review objectionable content within 24 hours.",
  },
  {
    q: "How do I block someone?",
    a: "Open the chat, tap the flag, and choose Report and block. Their conversation is hidden on that device. To ask us to remove the account, use the grievance form.",
  },
  {
    q: "How do I delete my account?",
    a: "In the app, open Profile, then Delete account. That page explains what we remove and how to email info@jobhiringpoint.com from your registered address. We complete a verified request within 30 days.",
  },
  {
    q: "Where are Terms and Privacy?",
    a: "On the sign-in screen and under Profile → Support & legal in the app. On the website they are linked in the footer.",
  },
];

export default function HelpPage() {
  return (
    <ContentPage
      title="Help Center"
      subtitle="Answers for the website and the Job Hiring Point app."
    >
      <div className="not-prose flex flex-col gap-4">
        {FAQ.map((item) => (
          <details
            key={item.q}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <summary className="cursor-pointer font-semibold text-slate-900">{item.q}</summary>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.a}</p>
          </details>
        ))}
      </div>
      <h2>Still need help?</h2>
      <p>
        Email <a href="mailto:info@jobhiringpoint.com">info@jobhiringpoint.com</a>, use the{" "}
        <Link href="/contact">contact form</Link>, or file a{" "}
        <Link href="/grievance">grievance</Link>. Office: Plot No. G-20, Office No. 111, Sector
        63, Gautam Budh Nagar, Noida, Uttar Pradesh 201301.
      </p>
      <p>
        See also <Link href="/community-guidelines">Community Guidelines</Link> and{" "}
        <Link href="/delete-account">Delete account</Link>.
      </p>
    </ContentPage>
  );
}
