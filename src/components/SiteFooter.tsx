import { CopyEmail } from "@/components/CopyEmail";
import { Section } from "@/components/Section";
import { profile } from "@/data/resume";

export function SiteFooter() {
  return (
    <footer className="pb-16 sm:pb-20">
      <Section id="elsewhere" title="Elsewhere">
        <ul className="-mx-1.5">
          <li>
            <CopyEmail email={profile.email} />
          </li>
          <li>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="quiet-link"
            >
              LinkedIn<span className="quiet-comma text-dim">, </span><span className="quiet-note">musabrashid</span>
            </a>
          </li>
          <li>
            <a
              href={`tel:${profile.phone.replace(/[^\d+]/g, "")}`}
              className="quiet-link"
            >
              Phone<span className="quiet-comma text-dim">, </span><span className="quiet-note">{profile.phone}</span>
            </a>
          </li>
        </ul>
      </Section>
    </footer>
  );
}
