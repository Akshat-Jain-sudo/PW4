import { useState } from 'react';
import { Check, Copy, ExternalLink, Mail, RotateCcw, Send } from 'lucide-react';
import type { CONTACT_DATA } from '../../data/socialLinks';
import { RoyalDivider } from '../ui/RoyalDivider';

interface ContactSectionProps {
  contact: typeof CONTACT_DATA;
  sectionRef: React.RefObject<HTMLElement | null>;
  stageRef: React.RefObject<HTMLDivElement | null>;
  onReplayAwakening: () => void;
}

export function ContactSection({
  contact,
  sectionRef,
  stageRef,
  onReplayAwakening,
}: ContactSectionProps) {
  const [copied, setCopied] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submittedNote, setSubmittedNote] = useState<string | null>(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !senderEmail.trim() || !message.trim()) {
      setSubmittedNote('Please complete all fields before dispatching.');
      return;
    }
    const subject = encodeURIComponent(`Portfolio Inquiry from ${senderName.trim()}`);
    const body = encodeURIComponent(
      `From: ${senderName.trim()} (${senderEmail.trim()})\n\n${message.trim()}`
    );
    window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`;
    setSubmittedNote('Mail client draft prepared for dispatch.');
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="imperial-section is-contact"
      aria-label="The Final Ascension"
    >
      <div className="imperial-stage" style={{ alignItems: 'flex-end', paddingBottom: '2.25rem' }}>
        <div
          ref={stageRef}
          className="imperial-stage-inner royal-panel assembly-reveal"
          data-interactive="true"
          style={{
            maxWidth: '940px',
            margin: '0 auto',
            padding: '1.5rem 1.75rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              marginBottom: '0.75rem',
            }}
          >
            <span className="font-tech" style={{ fontSize: '0.76rem', color: 'var(--antique-gold)' }}>
              V // {contact.subtitle}
            </span>
            <span className="imperial-tag is-emerald">{contact.location}</span>
          </div>

          <RoyalDivider />

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
              gap: '1.5rem',
              marginTop: '1.1rem',
              alignItems: 'start',
            }}
          >
            {/* Left: Channels & Social Registry */}
            <div>
              <p
                style={{
                  margin: '0 0 1rem',
                  fontSize: '0.9rem',
                  lineHeight: 1.62,
                  color: 'var(--metallic-silver)',
                }}
              >
                {contact.statement}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', marginBottom: '0.85rem' }}>
                <a href={`mailto:${contact.email}`} className="royal-btn is-gold">
                  <Mail size={13} />
                  <span>{contact.email}</span>
                </a>
                <button type="button" className="royal-btn" onClick={handleCopy}>
                  {copied ? <Check size={13} color="#54B898" /> : <Copy size={13} />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                {contact.socialLinks.map((link) =>
                  link.url ? (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="royal-btn is-emerald"
                    >
                      <span>{link.label}</span>
                      <ExternalLink size={12} />
                    </a>
                  ) : (
                    <span key={link.id} className="imperial-tag" title={link.placeholderNote}>
                      {link.label} // Editable
                    </span>
                  )
                )}
              </div>

              <button type="button" className="royal-btn" onClick={onReplayAwakening}>
                <RotateCcw size={13} />
                <span>Replay Royal Awakening</span>
              </button>
            </div>

            {/* Right: Direct Dispatch Form */}
            <form
              onSubmit={handleSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                <input
                  type="text"
                  placeholder="Your Name"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="royal-input"
                  aria-label="Your Name"
                />
                <input
                  type="email"
                  placeholder="Your Email"
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  className="royal-input"
                  aria-label="Your Email"
                />
              </div>
              <textarea
                rows={3}
                placeholder="Message or collaboration brief..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="royal-input"
                aria-label="Message"
                style={{ resize: 'vertical' }}
              />
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                <span style={{ fontSize: '0.76rem', color: 'var(--champagne-gold)' }}>
                  {submittedNote ?? ''}
                </span>
                <button type="submit" className="royal-btn is-gold">
                  <Send size={13} />
                  <span>Send Dispatch</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
