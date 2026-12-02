import type { Metadata } from "next";
import { ContentPage } from "@/components/marketing/ContentPage";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact Job Hiring Point for account help, hiring questions, and complaints.",
};

export default function ContactPage() {
  return (
    <ContentPage title="Contact Us" subtitle="Account help, hiring questions, and complaints.">
      <ContactForm />
    </ContentPage>
  );
}
