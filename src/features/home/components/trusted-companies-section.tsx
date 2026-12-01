
import Image from "next/image";
import netflexLogo from "@/assets/images/companies/netflix.svg";
import youtubeLogo from "@/assets/images/companies/youtube.svg";
import googleLogo from "@/assets/images/companies/google.svg";
import lenovoLogo from "@/assets/images/companies/lenovo.svg";
import slackLogo from "@/assets/images/companies/slack.svg";
import verizonLogo from "@/assets/images/companies/verizon.svg";
import lexmarkLogo from "@/assets/images/companies/lexmark.svg";
import microsoftLogo from "@/assets/images/companies/microsoft.svg";
const companies = [
  { name: "Netflix", image: netflexLogo },
  { name: "YouTube", image: youtubeLogo },
  { name: "Google", image: googleLogo },
  { name: "Lenovo", image: lenovoLogo },
  { name: "Slack", image: slackLogo },
  { name: "Verizon", image: verizonLogo },
  { name: "Lexmark", image: lexmarkLogo },
  { name: "Microsoft", image: microsoftLogo },
];

export function TrustedCompaniesSection() {
  return (
   <section className="bg-white py-12">
  <div className="mx-auto grid w-full max-w-6xl items-center gap-8 px-6 md:grid-cols-3">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            6.3k trusted companies
          </h2>

          <p className="mt-3 text-xs leading-5 text-gray-400">
            Our platform is trusted by companies and learners
            around the world.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 md:col-span-2 md:grid-cols-4">
          {companies.map((company) => (
            <div
              key={company.name}
              className="flex h-20 items-center justify-center rounded-sm bg-white p-3 shadow-sm"
            >
              <div className="relative h-18 w-18">
                <Image
                  src={company.image}
                  alt={`${company.name} logo`}
                  fill
                  sizes="60px"
                  className="object-contain"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
