import { Camera, Heart } from 'lucide-react';
import LegalTopBar from '../shared/LegalTopBar';
import './AboutScreen.css';

/**
 * AboutScreen
 * A standalone, full-viewport screen (same tier as Hub/Landing) telling
 * the personal story behind Momento. Reachable from the Hub's footer
 * links, with a back button to return and a cross-link down to the
 * Terms & Conditions screen.
 *
 * Layout note: on phones the "card" fills the whole screen edge to
 * edge. From tablet width up (see AboutScreen.css) it becomes a
 * centered, elevated card floating on the grain backdrop, echoing the
 * Hub screen's frosted card treatment — so the page reads as an
 * intentional layout on iPad/tablet/laptop/desktop rather than a
 * narrow mobile column stranded in empty space.
 */
function AboutScreen({ onBack, onSelectTerms }) {
  return (
    <section className="about-screen">
      {/* subtle paper grain, consistent with the gallery/hub texture */}
      <div className="about-grain" aria-hidden="true" />

      <div className="about-card">
        <LegalTopBar title="About" onBack={onBack} />

        <div className="about-scroll">
          <div className="about-hero">

            <p className="about-eyebrow">The story behind</p>
            <h1 className="about-title">Momento</h1>
          </div>

          <div className="about-body">
            <p>
              I built Momento because I missed something small: the
              plastic-and-mirror photobooths tucked into malls and fairs —
              the ones where you'd cram in with friends, wait for the
              flash, and walk away holding a strip of film before you'd
              even had time to overthink the pose.
            </p>

            <p>
              Our phones hold thousands of photos now, but most of them
              just sit there, buried in a camera roll and forgotten. I
              wanted something smaller and more intentional — an app that
              felt like an actual photobooth again: a few real shots, a
              little imperfection, and a strip you'd actually want to
              keep.
            </p>

            <div className="about-quote-card">
              <span className="about-quote-mark" aria-hidden="true">
                &ldquo;
              </span>
              <p className="about-quote-text">
                Every strip is a tiny piece of somewhere you've been.
              </p>
            </div>

            <p>
              Momento is a one-person project, built end to end by me —
              every screen, animation, and frame. There's no account to
              sign up for, no server collecting your data, and no cloud
              upload happening quietly in the background. Every photo you
              take stays right here, on your device, exactly where it
              belongs.
            </p>

            <p>
              Thank you for trying something I built with a lot of care.
              I hope Momento holds onto a few moments worth keeping.
            </p>
          </div>

          <div className="about-signature">
            <p className="about-signature-name">Richmond Arguelles</p>
            <p className="about-signature-role">
              Creator of Momento
            </p>
          </div>

          <div className="about-footer">
            

            <button className="about-footer-link" onClick={onSelectTerms}>
              Read the Terms &amp; Conditions
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AboutScreen;