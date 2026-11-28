import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import JobHeader from "@/components/career/job-header";
import JobSection from "@/components/career/job-section";
import ApplyButton from "@/components/career/apply-btn";
import { getJobDetails } from "../api";

type Props = {
  params: Promise<{ slug: string; locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { slug, locale } = await params;
  const t = await getTranslations({ locale, namespace: "career.jobDetails" });
  const tc = await getTranslations({ locale, namespace: "career.jobsContent" });
  const job = await getJobDetails(slug);
  if (!job) return { title: t("notFound") };
  const key = `jobs.${slug}.title`;
  return { title: tc.has(key) ? tc(key) : job.title };
}

export default async function JobDetailsPage({ params }: Props) {
  const { slug } = await params;
  const job = await getJobDetails(slug);
  if (!job) notFound(); // after this line, TypeScript knows job is not null

  const t = await getTranslations("career.jobDetails");
  const tp = await getTranslations("career.positions");
  const tc = await getTranslations("career.jobsContent");
  const format = await getFormatter();

  // Use the Arabic copy when it exists, otherwise the API text
  const pick = (field: string, fallback: string) =>
    tc.has(`jobs.${slug}.${field}`) ? tc(`jobs.${slug}.${field}`) : fallback;
  const pickList = (field: string, fallback: string[]) =>
    tc.has(`jobs.${slug}.${field}`) ? (tc.raw(`jobs.${slug}.${field}`) as string[]) : fallback;

  const title = pick("title", job.title);
  const location = pick("location", job.location);
  const requirements = pickList("requirements", job.requirements);
  const whoWeAre = tc.has("whoWeAre") ? tc("whoWeAre") : job.who_we_are;
  const benefits = tc.has("benefits") ? (tc.raw("benefits") as string[]) : job.benefits;
  const salary = tc.has("perYear") ? job.salary.replace("/ year", tc("perYear")) : job.salary;

  const jobType = tp.has(`types.${job.type}`) ? tp(`types.${job.type}`) : job.type;
  const deadline = format.dateTime(new Date(job.deadline), { dateStyle: "medium" });

  return (
    <main>
      <JobHeader job={{ ...job, title, location }} />

      <div className="mx-auto max-w-[640px] px-6 pt-12">
        <JobSection title={t("whoWeAre")} text={whoWeAre} />
        <JobSection title={t("requirements")} items={requirements} />
        <JobSection title={t("benefits")} items={benefits} />
        <JobSection title={t("salary")} text={salary} />
        <JobSection
          title={t("jobNature")}
          items={[
            `${t("jobType")}: ${jobType}`,
            `${t("location")}: ${location}`,
            `${t("vacancies")}: ${job.vacancies}`,
            `${t("deadline")}: ${deadline}`,
          ]}
        />
      </div>

      <ApplyButton applyUrl={job.apply_url} />
    </main>
  );
}