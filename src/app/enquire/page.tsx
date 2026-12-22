import type { Metadata } from "next";
import { SHARE_IMAGE, site } from "@/config/site";
import { EnquiryPanel } from "@/features/enquiry/EnquiryPanel";

const title = `Enquire | ${site.brand} by ${site.name}`;
const description = "Ask about a coral bead set for your wedding, chieftaincy, festival or celebration. Buy or rent, and we ship abroad.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/enquire" },
  openGraph: { type: "website", siteName: `${site.brand} by ${site.name}`, images: [SHARE_IMAGE], url: "/enquire", title, description },
  twitter: { card: "summary_large_image", title, description, images: [SHARE_IMAGE] },
};

/**
 * The Enquire form on a page of its own, for links from outside the site such as the chat assistant.
 * On the site, Enquire buttons open the same form over the page (src/features/enquiry).
 */
export default async function EnquirePage({ searchParams }: PageProps<"/enquire">) {
  const { about } = await searchParams;
  return (
    <main className="flex min-h-[100dvh] flex-col bg-night lg:items-center lg:justify-center lg:bg-espresso lg:p-6">
      <div className="w-full lg:max-w-[1080px]">
        <EnquiryPanel subjectId={typeof about === "string" ? about : undefined} />
      </div>
    </main>
  );
}
