import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { FileText, Shield, RefreshCcw, IndianRupee, Phone, ArrowLeft, type LucideIcon } from "lucide-react";

const SECTION_ICONS: Record<string, { icon: LucideIcon; color: string; bg: string }> = {
  "Terms and Conditions":   { icon: FileText,    color: "text-blue-500",    bg: "bg-blue-500/10" },
  "Privacy Policy":         { icon: Shield,      color: "text-emerald-500", bg: "bg-emerald-500/10" },
  "Refund and Cancellation":{ icon: RefreshCcw,  color: "text-amber-500",   bg: "bg-amber-500/10" },
  "Pricing":                { icon: IndianRupee, color: "text-purple-500",  bg: "bg-purple-500/10" },
  "Contact Us":             { icon: Phone,       color: "text-teal-500",    bg: "bg-teal-500/10" },
};

export default function PolicyPage() {
  const sections = [
    { title: "Terms and Conditions", items: [
      { label: "Introduction", text: "Welcome to MedEase! By accessing our website, you agree to comply with and be bound by the following terms and conditions." },
      { label: "Service Terms", text: "Our services are provided for booking medical appointments and accessing health-related resources." },
      { label: "User Responsibilities", text: "You agree to provide accurate information and not misuse the platform. Unauthorized access may lead to account suspension." },
      { label: "Intellectual Property", text: "All content on our website is owned by MedEase. Unauthorized use is prohibited." },
      { label: "Liability", text: "We strive for accuracy; however, we are not liable for any errors or disruptions." },
    ]},
    { title: "Privacy Policy", items: [
      { label: "Information Collection", text: "We collect personal information such as name, email, contact number, and payment details securely." },
      { label: "Use of Information", text: "Your information is used solely for service delivery and improving our platform." },
      { label: "Data Protection", text: "We employ industry-standard measures to protect your information." },
      { label: "Third-party Sharing", text: "We do not share your information except as necessary for processing or when legally required." },
    ]},
    { title: "Refund and Cancellation", items: [
      { label: "Refunds", text: "Refunds processed within 2 days of request. Amount credited within 5-7 working days." },
      { label: "Cancellations", text: "Allowed if requested 24 hours before appointment. Contact support for assistance." },
      { label: "Contact", text: "For queries: shreyanahta172004@gmail.com" },
    ]},
    { title: "Pricing", items: [
      { label: "Currency", text: "All prices in INR, inclusive of applicable taxes unless stated otherwise." },
    ]},
    { title: "Contact Us", items: [
      { label: "Phone", text: "7073710757" },
      { label: "Email", text: "shreyanahta172004@gmail.com" },
      { label: "Address", text: "Nehru Marg Kushalgarh, Banswara, Rajasthan 327801" },
    ]},
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-3 mb-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
          <FileText className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Terms and Policies</h1>
          <p className="text-sm text-muted-foreground">Last updated: June 2026</p>
        </div>
      </div>

      <div className="space-y-4">
        {sections.map((section) => {
          const iconInfo = SECTION_ICONS[section.title] || { icon: FileText, color: "text-gray-600", bg: "bg-gray-50" };
          const SectionIcon = iconInfo.icon;
          return (
            <Card key={section.title} className="shadow-card overflow-hidden">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-medium flex items-center gap-2.5">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${iconInfo.bg}`}>
                    <SectionIcon className={`h-4 w-4 ${iconInfo.color}`} />
                  </div>
                  {section.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {section.items.map((item) => (
                  <div key={item.label} className="text-sm">
                    <span className="font-medium text-foreground">{item.label}:</span>{" "}
                    <span className="text-muted-foreground">{item.text}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Separator />
      <div className="text-center">
        <Link href="/" className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium text-sm transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>
      </div>
    </div>
  );
}
