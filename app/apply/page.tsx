import type { Metadata } from "next";
import { FormPageLayout } from "@/components/forms/FormPageLayout";
import { CandidateApplyForm } from "@/components/forms/LeadForms";

export const metadata: Metadata = {
  title: "Apply for a Job",
  description: "Submit your profile and get matched to relevant job openings.",
};

export default function ApplyPage() {
  return (
    <FormPageLayout active="jobs">
      <div className="mx-auto max-w-lg">
        <CandidateApplyForm />
      </div>
    </FormPageLayout>
  );
}
