import type { Metadata } from "next";
import { ContentPage } from "@/components/marketing/ContentPage";
import {
  LegalContact,
  LegalDocument,
  LegalIntro,
  LegalLink,
  LegalList,
  LegalNotice,
  LegalSection,
  LegalSubheading,
} from "@/components/marketing/LegalDocument";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for Job Hiring Point — how we collect, use, and protect your data.",
};

const ADDRESS =
  "Plot No. G-20, Office No. 111, Sector 63, Gautam Budh Nagar, Noida, Uttar Pradesh - 201301, India.";

export default function PrivacyPage() {
  return (
    <ContentPage
      title="Privacy Policy"
      subtitle="Last updated on: June 25, 2026"
      plain
    >
      <LegalDocument>
        <LegalIntro>
          <p>
            This Privacy Policy (&quot;Privacy Policy&quot;) applies to your use of (a) the
            website{" "}
            <LegalLink href="https://jobhiringpoint.com" external>
              https://jobhiringpoint.com
            </LegalLink>{" "}
            and the Job Hiring Point apps for iOS and Android (together, the
            &quot;Platform&quot;), and (b) the recruitment and career-related services offered
            through the Platform (hereinafter collectively referred to as
            &quot;Services&quot;), owned, controlled, and operated by Job Hiring Point
            (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;).
          </p>
          <p>
            For the purposes of this Privacy Policy, &quot;you&quot; and &quot;your&quot; shall
            mean the user of the Platform and the Services, whether you are a job seeker, an
            recruiter, or a casual visitor (&quot;User&quot;). This Privacy Policy sets out what
            data we collect, why we use it, and how we protect it. By accessing the Platform
            and Services, you signify that you have read, understood, and agree to be bound by
            this Privacy Policy. Please read this in conjunction with our{" "}
            <LegalLink href="/terms">Terms and Conditions</LegalLink>.
          </p>
          <LegalNotice>
            BY ACCEPTING THE TERMS OF THIS PRIVACY POLICY, YOU EXPRESSLY CONSENT TO JOB HIRING
            POINT&apos;S COLLECTION, RETENTION, ANALYSIS, USE, AND DISCLOSURE OF YOUR PERSONAL
            DATA IN ACCORDANCE WITH THIS POLICY.
          </LegalNotice>
        </LegalIntro>

        <LegalSection title="1. Objective & Scope">
          <p>
            Job Hiring Point is committed to protecting your privacy. This policy governs your
            use of the Platform and any new feature or tool added. We aim to provide a
            transparent summary of our practices regarding Personal Data collected through
            various sources. If you engage in specific services, we may provide additional,
            customized disclosures.
          </p>
        </LegalSection>

        <LegalSection title="2. Data Collected">
          <p>
            &quot;Personal Data&quot; means any information relating to you which, directly or
            indirectly, is capable of identifying you.
          </p>
          <LegalSubheading>Information Provided by You</LegalSubheading>
          <p>To access our Services, you may provide:</p>
          <LegalList
            items={[
              <>
                <strong>Identity Data:</strong> Full name, contact number, email address,
                location, and date of birth.
              </>,
              <>
                <strong>Professional Data:</strong> Resume/CV, work history, educational
                qualifications, skill sets, portfolio links, and salary expectations.
              </>,
              <>
                <strong>Recruiter Data:</strong> Company name, corporate address, job
                descriptions, and hiring requirements.
              </>,
              <>
                <strong>Platform Inputs:</strong> We collect information you upload, including
                resume files, cover letters, profile photos, and inputs provided during
                chat/application processes.
              </>,
            ]}
          />
          <LegalSubheading>Automated Data</LegalSubheading>
          <p>We collect usage logs, including:</p>
          <LegalList
            items={[
              "IP addresses and Device identifiers.",
              "Browser type and operating system.",
              "Traffic data, including time spent on the Platform and navigation patterns.",
            ]}
          />
          <LegalSubheading>Permissions</LegalSubheading>
          <p>To enhance your experience, we may request:</p>
          <LegalList
            items={[
              <>
                <strong>Camera/Media Access:</strong> To upload documents or professional
                photos.
              </>,
              <>
                <strong>Location Data:</strong> To suggest jobs relevant to your proximity.
              </>,
              <>
                <strong>Microphone/Files:</strong> If you use voice-to-text features or upload
                external documents.
              </>,
            ]}
          />
        </LegalSection>

        <LegalSection title="3. Method and Manner of Use of Personal Data">
          <p>We use your Personal Data to:</p>
          <LegalList
            items={[
              "Provide, maintain, and troubleshoot our recruitment Services.",
              "Connect job seekers with relevant recruiters and vice versa.",
              "Develop, train, and improve our algorithms for better job matching.",
              "Communicate with you regarding application status, job alerts, and platform updates.",
              "Send marketing communications or special offers related to career development (you may opt-out at any time).",
              "Enforce our Terms and Conditions and protect our legal rights.",
              "Comply with applicable laws and regulatory obligations.",
            ]}
          />
        </LegalSection>

        <LegalSection title="4. Access and Updation of Personal Data">
          <p>
            It is your responsibility to ensure the information provided is accurate and
            current. You may request access to, correction of, or deletion of your Personal
            Data at any time by contacting{" "}
            <LegalLink href="mailto:info@jobhiringpoint.com">
              info@jobhiringpoint.com
            </LegalLink>
            . We aim to respond within 7 days of your request. We may require identity
            verification before processing these requests.
          </p>
        </LegalSection>

        <LegalSection title="5. Sharing of Data">
          <p>
            We do not sell your personal data. However, you acknowledge that we may share
            your data with:
          </p>
          <LegalList
            items={[
              <>
                <strong>Recruiters:</strong> When you apply for a job, your profile
                and contact details are shared with the hiring party.
              </>,
              <>
                <strong>Service Providers:</strong> Third party tools (e.g., cloud hosting,
                analytics, email providers) that help us run the Platform.
              </>,
              <>
                <strong>Legal Compliance:</strong> Law enforcement or government authorities if
                mandated by law.
              </>,
            ]}
          />
        </LegalSection>

        <LegalSection title="6. Data Retention and Erasure">
          <p>
            You may request the deletion of your account at any time. Upon your request, we
            will erase your data unless retention is necessary to comply with legal
            obligations, prevent fraud, or resolve disputes. Note that after deletion, you
            will no longer be able to access the Platform or our Services.
          </p>
        </LegalSection>

        <LegalSection title="7. Data Security">
          <p>
            We employ industry standard encryption (SSL/TLS) for data transmission. While we
            utilize robust security measures, please understand that no method of transmission
            over the internet is 100% secure. You use the Platform at your own risk. In the
            event of a security breach, we will take steps to mitigate damage and, where
            required, notify you.
          </p>
        </LegalSection>

        <LegalSection title="8. Children's Data">
          <p>
            Our Platform and Services are intended for professional use by adults. We do not
            knowingly collect Personal Data from anyone under the age of 18.
          </p>
        </LegalSection>

        <LegalSection title="9. Privacy Policy Updates">
          <p>
            We reserve the right to modify this Privacy Policy. Changes are effective
            immediately upon publication on the Platform. Continued use of our Services
            constitutes your agreement to the updated policy.
          </p>
        </LegalSection>

        <LegalSection title="10. Cookie Policy">
          <p>
            We use cookies to remember your preferences, keep you logged in, and analyze
            traffic. You can disable cookies through your browser settings, though this may
            restrict your ability to use certain features of the Platform. See also our{" "}
            <LegalLink href="/cookies">Cookie Policy</LegalLink>.
          </p>
        </LegalSection>

        <LegalSection title="11. Artificial Intelligence (AI)">
          <p>
            Some features of our platform (e.g., resume parsing, AI-based matching) are
            powered by AI. Any data you disclose while interacting with AI-powered features is
            handled with the same privacy and security standards as the rest of your Personal
            Data.
          </p>
        </LegalSection>

        <LegalSection title="12. Contact Us">
          <p>For any questions, or concerns regarding your privacy, please contact our team:</p>
          <LegalContact email="info@jobhiringpoint.com" address={ADDRESS} />
        </LegalSection>
      </LegalDocument>
    </ContentPage>
  );
}
