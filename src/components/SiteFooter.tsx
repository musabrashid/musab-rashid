import { Section } from "@/components/Section";
import { profile } from "@/data/resume";

export function SiteFooter() {
  return (
    <footer className="pb-16 sm:pb-20">
      <Section id="elsewhere" title="Elsewhere">
        <ul className="-mt-[0.1875rem]">
          <li>
            <a href={`mailto:${profile.email}`} className="quiet-link">
              Email<span className="text-dim">, {profile.email}</span>
            </a>
          </li>
          <li>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="quiet-link"
            >
              LinkedIn<span className="text-dim">, musabrashid</span>
            </a>
          </li>
          <li>
            <a
              href={`tel:${profile.phone.replace(/[^\d+]/g, "")}`}
              className="quiet-link"
            >
              Phone<span className="text-dim">, {profile.phone}</span>
            </a>
          </li>
        </ul>
      </Section>
    </footer>
  );
}
