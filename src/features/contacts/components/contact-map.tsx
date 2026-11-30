
import type { ContactMapLocation } from "../types/contacts.types";

interface ContactMapProps {
  location: ContactMapLocation;
}

export function ContactMap({ location }: ContactMapProps) {
  const { lat, lng, zoom } = location;

  return (
    <section className="h-[300px] w-full md:h-[360px]">
      <iframe
        title="Our location"
        src={`https://maps.google.com/maps?q=${lat},${lng}&z=${zoom}&output=embed`}
        width="100%"
        height="100%"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="border-0"
      />
    </section>
  );
}
