import type { Metadata } from "next";
import { FormPageLayout } from "@/components/forms/FormPageLayout";
import { RecruiterRequirementForm } from "@/components/forms/LeadForms";

export const metadata: Metadata = {
  title: "Post a Hiring Requirement",
  description: "Tell us your hiring needs and get a screened shortlist of candidates.",
};

export default function HirePage() {
  return (
    <FormPageLayout active="companies">
      <div className="mx-auto max-w-lg">
        <RecruiterRequirementForm />
      </div>
    </FormPageLayout>
  );
}
