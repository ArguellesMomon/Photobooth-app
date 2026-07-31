import { ScrollText } from 'lucide-react';
import LegalTopBar from '../shared/LegalTopBar';
import './TermsScreen.css';

const LAST_UPDATED = 'July 31, 2026';

/**
 * Section copy lives as data rather than inline JSX so the legal text
 * is easy to scan, update, or hand off for review in one place.
 */
const SECTIONS = [
  {
    title: 'Acceptance of Terms',
    body: `By using Momento, you agree to these Terms & Conditions. If you
      do not agree with any part of them, please discontinue use of the
      app.`,
  },
  {
    title: 'Description of Service',
    body: `Momento is a browser-based digital photobooth. It lets you
      capture single photos or photo strips using your device's camera,
      apply filters, stickers, and frames, and save the results
      directly on your own device.`,
  },
  {
    title: 'Camera Access & Permissions',
    body: `Momento requests access to your device camera solely to let
      you capture photos within the app. That access is used in real
      time and is never recorded, transmitted, or stored anywhere
      other than the photo you actively choose to save. You can revoke
      camera permission at any time through your browser settings.`,
  },
  {
    title: 'Your Photos & Local Storage',
    body: `Every photo and photo strip you create is stored locally on
      your device, inside your browser's own storage. Momento does not
      upload, transmit, back up, or have any access to your photos on
      any server — there simply isn't one. This also means your photos
      never leave your device unless you choose to download or share
      them yourself; clearing your browser data, uninstalling the app,
      or switching devices will permanently delete your saved photos,
      and Momento has no way to recover them. You're responsible for
      backing up anything you want to keep.`,
  },
  {
    title: 'Ownership of Content',
    body: `You own every photo you take with Momento. We claim no
      rights, license, or ownership over your captured content. You're
      responsible for what you photograph and how you use, share, or
      distribute it — including making sure you have the right to
      photograph and share images of other people.`,
  },
  {
    title: 'Acceptable Use',
    body: `Please use Momento respectfully and lawfully. You agree not
      to use the app to capture, create, or share content that is
      illegal, harmful, or that violates the privacy or rights of
      others, including photographing anyone without their consent
      where consent is required.`,
  },
  {
    title: 'Intellectual Property',
    body: `The Momento name, logo, visual design, animations, and
      underlying code are the intellectual property of its developer,
      Richmond Arguelles. Your own photos and any content you create
      with the app remain entirely yours, as described above.`,
  },
  {
    title: 'Third-Party Services',
    body: `Momento loads web fonts from Google Fonts to display its
      typography. Aside from that, Momento does not use analytics,
      tracking, or advertising services of any kind, and does not
      share data with third parties — because it does not collect or
      transmit personal data in the first place.`,
  },
  {
    title: 'No Warranty',
    body: `Momento is provided "as is" and "as available," without
      warranties of any kind, express or implied. We don't guarantee
      the app will be error-free or uninterrupted, or that your saved
      photos will persist indefinitely — storage lives in your
      browser and can be affected by device or browser behavior
      outside our control.`,
  },
  {
    title: 'Limitation of Liability',
    body: `To the fullest extent permitted by law, Richmond Arguelles
      and Momento are not liable for any loss of photos, data, or
      other damages arising from your use of the app, including
      browser storage limits being reached, accidental deletion, or
      device failure.`,
  },
  {
    title: "Children's Use",
    body: `Momento does not knowingly collect personal information
      from anyone, including children, because it does not collect
      personal information at all. That said, the app is intended for
      general audiences, and users under 13 should use Momento with a
      parent or guardian's guidance.`,
  },
  {
    title: 'Changes to These Terms',
    body: `These Terms may be updated from time to time as the app
      evolves. Continued use of Momento after changes are posted means
      you accept the revised Terms.`,
  },
  {
    title: 'Contact',
    body: `Questions about these Terms? You can reach the developer,
      Richmond Arguelles, through the Momento project's GitHub
      repository.`,
  },
];

/**
 * TermsScreen
 * Standalone, full-viewport screen (same tier as Hub/Landing) laying
 * out the app's Terms & Conditions as numbered, scannable sections.
 * Reachable from the Hub's footer link — read-only, no acceptance
 * gate required to proceed.
 *
 * Layout note: on phones the "card" fills the whole screen edge to
 * edge. From tablet width up (see TermsScreen.css) it becomes a
 * centered, elevated card floating on the grain backdrop, matching
 * the same treatment used on the About screen and the Hub's card.
 */
function TermsScreen({ onBack, onSelectAbout }) {
  return (
    <section className="terms-screen">
      <div className="terms-grain" aria-hidden="true" />

      <div className="terms-card">
        <LegalTopBar title="Terms & Conditions" onBack={onBack} />

        <div className="terms-scroll">
          <div className="terms-hero">
            <div className="terms-icon">
              <ScrollText size={22} strokeWidth={1.75} />
            </div>

            <h1 className="terms-title">Terms &amp; Conditions</h1>
            <p className="terms-updated">Last updated {LAST_UPDATED}</p>
          </div>

          <p className="terms-intro">
            The short version: your photos stay on your device, Momento
            doesn't have a server to send them to, and we're not
            collecting anything about you. The full details are below.
          </p>

          <ol className="terms-sections">
            {SECTIONS.map((section, index) => (
              <li className="terms-section" key={section.title}>
                <h2 className="terms-section-heading">
                  <span className="terms-section-number">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {section.title}
                </h2>
                <p className="terms-section-body">{section.body}</p>
              </li>
            ))}
          </ol>

          <div className="terms-footer">
            <p className="terms-footer-note">
              Momento is an independent, solo-developed project.
            </p>

            <button className="terms-footer-link" onClick={onSelectAbout}>
              Meet the developer
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default TermsScreen;