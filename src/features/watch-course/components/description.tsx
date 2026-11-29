import { SectionHeading } from "./section-heading";

export function DescriptionSection({ paragraphs }: { paragraphs: string[] }) {
  return (
    <section className="min-w-0 space-y-4 sm:space-y-5">
      <SectionHeading title="Lectures Description" />
      <div className="space-y-4 break-words text-xs leading-relaxed text-slate-600 sm:space-y-5">
        {paragraphs.map((text, i) => (
          <p key={i} className="break-words">{text}</p>
        ))}
      </div>
    </section>
  );
}
