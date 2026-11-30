
"use client";

import { useContacts } from "../hooks/use-contacts";

import { ContactHero } from "./contact-hero";
import { BranchesSection } from "./branches-section";
import { ContactInfo } from "./contact-info";
import { ContactForm } from "./contact-form";
import { ContactMap } from "./contact-map";

export function ContactsPage() {
  const { data, isLoading, isError } = useContacts();

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-sm text-gray-500">Loading contacts...</p>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-sm text-red-500">
          Something went wrong while loading the page.
        </p>
      </div>
    );
  }

  const { page, branches, contact_info } = data.data;

  const heroContent = page.content.find(
    (item) => item.type === "hero",
  );

  const branchesContent = page.content.find(
    (item) => item.type === "branches",
  );

  const mapContent = page.content.find(
    (item) => item.type === "map",
  );

  const heroData = {
    title: heroContent?.title ?? page.title,
    description: heroContent?.body ?? "",
    email: contact_info.emails[0] ?? "",
    image: "/images/contacts/contact-hero.png",
  };

  const branchesData = branches.map((branch) => ({
    id: branch.id,
    name: branch.name,
    address: branch.address,
    image: branch.image_url,
  }));

  const mapLocation = {
    lat: mapContent?.lat ?? 0,
    lng: mapContent?.lng ?? 0,
    zoom: mapContent?.zoom ?? 12,
  };

  return (
    <main>
      <ContactHero data={heroData} />

      <BranchesSection
        title={branchesContent?.title ?? ""}
        description={branchesContent?.body ?? ""}
        branches={branchesData}
      />

      <section className="bg-gray-50 py-12 md:py-16">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="mb-8 text-center text-2xl font-semibold text-gray-900 md:text-3xl">
            Contact Us
          </h2>

          <div className="grid items-start gap-10 md:grid-cols-2 md:gap-16">
            <ContactInfo data={contact_info} />
            <ContactForm />
          </div>
        </div>
      </section>

      {mapContent?.lat != null && mapContent?.lng != null && (
        <ContactMap location={mapLocation} />
      )}
    </main>
  );
}
