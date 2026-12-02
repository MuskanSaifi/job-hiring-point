import type { Metadata } from "next";
import { ContentPage } from "@/components/marketing/ContentPage";
import {
  LegalClause,
  LegalContact,
  LegalDocument,
  LegalIntro,
  LegalLink,
  LegalList,
  LegalSection,
} from "@/components/marketing/LegalDocument";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms and Conditions for using Job Hiring Point platform and services.",
};

const ADDRESS =
  "Plot No. G-20, Office No. 111, Sector 63, Gautam Budh Nagar, Noida, Uttar Pradesh - 201301, India.";

export default function TermsPage() {
  return (
    <ContentPage title="Terms and Conditions" subtitle="Last updated on: June 25, 2026" plain>
      <LegalDocument>
        <LegalIntro>
          <p>
            These Terms and Conditions (&quot;Terms&quot;) govern the access and use by you
            (&quot;User&quot;, &quot;you&quot;, &quot;your&quot;) of the website{" "}
            <LegalLink href="https://jobhiringpoint.com" external>
              https://jobhiringpoint.com
            </LegalLink>{" "}
            and the Job Hiring Point apps for iOS and Android (together, the
            &quot;Platform&quot;) and the recruitment services provided by Job Hiring Point
            (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;).
          </p>
          <p>
            Please read these Terms carefully before accessing or using the Platform. These
            Terms incorporate our <LegalLink href="/privacy">Privacy Policy</LegalLink>, our{" "}
            <LegalLink href="/community-guidelines">Community Guidelines</LegalLink>, and any
            additional guidelines or policies published on the Platform. By accessing or using
            the Platform, you acknowledge that you have read, understood, and agreed to be bound
            by these Terms, creating a binding contractual relationship between you and Job
            Hiring Point. If you do not agree to these Terms, you may not access or use the
            Platform or our Services.
          </p>
        </LegalIntro>

        <LegalSection title="1. Definitions">
          <LegalList
            items={[
              <>
                &quot;Additional Terms&quot; shall mean any guidelines, policies, or disclaimers
                issued by us from time to time.
              </>,
              <>
                &quot;Applicable Law&quot; means any statute, law, regulation, or order having
                the force of law in India.
              </>,
              <>
                &quot;Platform&quot; means the website owned and operated by Job Hiring Point at{" "}
                <LegalLink href="https://jobhiringpoint.com" external>
                  https://jobhiringpoint.com
                </LegalLink>
                .
              </>,
              <>
                &quot;Services&quot; includes job listing services, candidate profile hosting,
                job application management, AI-based matching, and other related career
                services.
              </>,
            ]}
          />
        </LegalSection>

        <LegalSection title="2. Eligibility">
          <p>By accepting these Terms, you represent and warrant that:</p>
          <LegalList
            items={[
              "You possess full legal capacity and authority to enter into this agreement;",
              "You are at least 18 years of age;",
              "You are a resident of India (or authorized to use the service in your jurisdiction);",
              "You have not been previously suspended or disqualified from using our Services;",
              "You will not impersonate any person or entity.",
            ]}
          />
          <p>
            If you are acting on behalf of an organization, you confirm that you have the
            necessary authorization to bind that entity to these Terms.
          </p>
        </LegalSection>

        <LegalSection title="3. Services and User Conduct">
          <LegalClause number="3.1.">
            We provide a platform for recruiters to post jobs and for job seekers to view and
            apply for such opportunities. We act as a facilitator and do not guarantee
            successful hiring or job placement.
          </LegalClause>
          <LegalClause number="3.2.">
            You agree that all information provided — including resumes, qualifications, and job
            descriptions — is accurate, current, and not misleading. We reserve the right to
            suspend accounts providing false or fraudulent information.
          </LegalClause>
          <LegalClause number="3.3.">
            <strong>AI-Powered Features:</strong> You acknowledge that our platform may utilize
            AI-based models for job matching and preliminary screening. Job Hiring Point is
            not liable for any outcomes or decisions made through these AI processes.
          </LegalClause>
          <LegalClause number="3.4.">
            <strong>Third-Party Services:</strong> The Platform may contain links to third party
            services. Your use of such services is at your own risk and subject to the terms
            of those specific third parties.
          </LegalClause>
        </LegalSection>

        <LegalSection title="4. Communication Policy">
          <p>
            You authorize Job Hiring Point and its affiliates to contact you via SMS, WhatsApp,
            email, push notifications, and AI-driven calls regarding your account, job
            applications, and marketing communications. You acknowledge that this consent
            overrides any &quot;Do Not Disturb&quot; (DND) registration on your mobile number.
          </p>
        </LegalSection>

        <LegalSection title="5. Profile Creation and Security">
          <LegalClause number="5.1.">
            To access Services, you must create an account. You are solely responsible for
            maintaining the confidentiality of your account credentials and for all activities
            occurring under your account.
          </LegalClause>
          <LegalClause number="5.2.">
            You agree to notify us immediately of any unauthorized use. Job Hiring Point is not
            liable for any loss arising from your failure to protect your account.
          </LegalClause>
        </LegalSection>

        <LegalSection title="6. Intellectual Property">
          <p>
            All rights, title, and interest in the Platform, including software, text,
            graphics, logos, and trademarks, are owned by Job Hiring Point. You are granted a
            limited, non-exclusive, non-transferable license to use the Platform. You may not
            copy, modify, distribute, or create derivative works from our content without our
            prior written consent.
          </p>
        </LegalSection>

        <LegalSection title="7. Prohibited Conduct">
          <p>You agree not to:</p>
          <LegalList
            items={[
              "Infringe upon the intellectual property rights of any party;",
              "Use automated tools (bots, spiders, scrapers) to collect data from the Platform;",
              "Transmit viruses, malware, or harmful code;",
              "Upload content that is obscene, defamatory, harmful to children, or violates the security and sovereignty of India;",
              "Post a fake job, harass another user, or send sexual, hateful, or threatening messages;",
              "Reverse engineer or disassemble any part of the Platform.",
            ]}
          />
          <p>
            Jobs, profiles, and messages are user content. You can report them in the app or
            through our grievance form. We review reports of objectionable content within 24
            hours and may remove the content and suspend the account. See the{" "}
            <LegalLink href="/community-guidelines">Community Guidelines</LegalLink>.
          </p>
        </LegalSection>

        <LegalSection title="8. Disclaimer and Limitation of Liability">
          <LegalClause number="8.1.">
            The Platform and Services are provided on an &quot;AS IS&quot; and &quot;AS
            AVAILABLE&quot; basis. We disclaim all warranties, express or implied, including
            fitness for a particular purpose or non-infringement.
          </LegalClause>
          <LegalClause number="8.2.">
            Job Hiring Point shall not be liable for any indirect, incidental, or consequential
            damages.
          </LegalClause>
        </LegalSection>

        <LegalSection title="9. Indemnity">
          <p>
            You agree to indemnify and hold harmless Job Hiring Point, its team, and employees
            from any claims, losses, or expenses (including legal fees) arising from your
            breach of these Terms, your misuse of the Platform, or your violation of any
            Applicable Law.
          </p>
        </LegalSection>

        <LegalSection title="10. Termination">
          <p>
            We reserve the right to terminate or suspend your access to the Platform immediately
            if you breach these Terms. Upon termination, your right to use the Services shall
            cease, and you must discontinue all use of the Platform.
          </p>
        </LegalSection>

        <LegalSection title="11. Dispute Resolution">
          <LegalClause number="11.1.">
            These Terms are governed by the laws of India.
          </LegalClause>
          <LegalClause number="11.2.">
            Any dispute shall be resolved through binding arbitration in Noida, in accordance
            with the Arbitration and Conciliation Act, 1996. The seat of arbitration shall be
            Noida.
          </LegalClause>
          <LegalClause number="11.3.">
            The cost of arbitration shall be determined by the arbitrator. Each party shall
            initially bear their own costs, subject to the final award.
          </LegalClause>
        </LegalSection>

        <LegalSection title="12. Contact Details">
          <p>
            For any queries, or the exercise of your legal rights, please contact our Team:
          </p>
          <LegalContact email="info@jobhiringpoint.com" address={ADDRESS} />
        </LegalSection>
      </LegalDocument>
    </ContentPage>
  );
}
