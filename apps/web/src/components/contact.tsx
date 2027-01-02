import { CALENDLY_URL, CONTACT_EMAIL } from "@/content/profile";

const MAILTO = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Hello from your portfolio")}`;

/** "Send a message" (opens the visitor's email app) + "Book a call", used in the intro and the footer. */
export function ContactActions({ className = "" }: { className?: string }) {
  return (
    <div className={`actions ${className}`}>
      <a className="btn btn--primary" href={MAILTO}>
        Send a message
      </a>
      <a className="btn btn--secondary" href={CALENDLY_URL} target="_blank" rel="noopener noreferrer">
        Book a call
      </a>
    </div>
  );
}
