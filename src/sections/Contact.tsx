import { useState } from 'react';
import { Check, Copy, ExternalLink, Mail, RotateCcw, Send } from 'lucide-react';
import { EngravedCard } from '../components/ui/EngravedCard';
import { GoldDivider } from '../components/ui/GoldDivider';
import { RoyalButton } from '../components/ui/RoyalButton';
import { SectionLabel } from '../components/ui/SectionLabel';
import { SOCIAL_CONTACT_DATA } from '../data/socialLinks';

interface ContactProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  stageRef: React.RefObject<HTMLDivElement | null>;
  onReplayAwakening: () => void;
}

export function Contact({
  sectionRef,
  stageRef,
  onReplayAwakening,
}: ContactProps) {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SOCIAL_CONTACT_DATA.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!name.trim() || !trimmedEmail.includes('@') || message.trim().length < 5) {
      setStatus('Please enter your name, a valid email, and a message (min 5 characters).');
      return;
    }

    if (SOCIAL_CONTACT_DATA.formspreeEndpoint) {
      try {
        setSubmitting(true);
        const res = await fetch(SOCIAL_CONTACT_DATA.formspreeEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name: name.trim(), email: trimmedEmail, message: message.trim() }),
        });
        if (res.ok) {
          setStatus('Dispatch transmitted.');
          setName('');
          setEmail('');
          setMessage('');
        } else {
          setStatus('Endpoint rejected dispatch; use direct email below.');
        }
      } catch {
        setStatus('Network error; use direct email below.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const subject = encodeURIComponent(`Portfolio Inquiry — ${name.trim()}`);
    const body = encodeURIComponent(`From: ${name.trim()} (${trimmedEmail})\n\n${message.trim()}`);
    window.location.href = `mailto:${SOCIAL_CONTACT_DATA.email}?subject=${subject}&body=${body}`;
    setStatus('Prepared mail client dispatch.');
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="story-section is-contact"
      aria-label="Contact — The Final Ascension"
    >
      <div
        className="story-sticky-stage"
        style={{ alignItems: 'flex-end', paddingBottom: '2.25rem' }}
      >
        <div
          ref={stageRef}
          className="story-container particle-reveal"
          style={{ maxWidth: '940px', margin: '0 auto' }}
        >
          <EngravedCard style={{ padding: '1.55rem 1.75rem' }}>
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
              <SectionLabel indexLabel="V" title={SOCIAL_CONTACT_DATA.subheading} />
              <span className="tech-chip is-emerald">{SOCIAL_CONTACT_DATA.location}</span>
            </div>

            <GoldDivider glyph="⚜" />

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
                gap: '1.5rem',
                marginTop: '1.1rem',
                alignItems: 'start',
              }}
            >
              <div>
                <p
                  className="body-copy"
                  style={{ margin: '0 0 1rem', fontSize: '0.9rem', color: 'var(--silver-metal)' }}
                >
                  {SOCIAL_CONTACT_DATA.statement}
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', marginBottom: '0.85rem' }}>
                  <RoyalButton href={`mailto:${SOCIAL_CONTACT_DATA.email}`} variant="gold">
                    <Mail size={13} />
                    <span>{SOCIAL_CONTACT_DATA.email}</span>
                  </RoyalButton>
                  <RoyalButton onClick={handleCopy}>
                    {copied ? <Check size={13} color="var(--emerald-royal)" /> : <Copy size={13} />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </RoyalButton>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                  {SOCIAL_CONTACT_DATA.channels.map((ch) =>
                    ch.url ? (
                      <RoyalButton
                        key={ch.id}
                        href={ch.url}
                        target="_blank"
                        rel="noreferrer"
                        variant="emerald"
                      >
                        <span>{ch.label}</span>
                        <ExternalLink size={12} />
                      </RoyalButton>
                    ) : (
                      <span key={ch.id} className="tech-chip" title={ch.placeholder}>
                        {ch.label} [EDIT ME]
                      </span>
                    )
                  )}
                </div>

                <RoyalButton onClick={onReplayAwakening}>
                  <RotateCcw size={13} />
                  <span>Replay Awakening</span>
                </RoyalButton>
              </div>

              <form
                onSubmit={handleSubmit}
                noValidate
                style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                  <input
                    type="text"
                    placeholder="Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="royal-field"
                    aria-label="Your Name"
                    required
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="royal-field"
                    aria-label="Your Email"
                    required
                  />
                </div>
                <textarea
                  rows={3}
                  placeholder="Inquiry or engineering brief..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="royal-field"
                  aria-label="Message"
                  style={{ resize: 'vertical' }}
                  required
                />
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                  }}
                >
                  <span style={{ fontSize: '0.76rem', color: 'var(--gold-champagne)' }}>
                    {status ?? ''}
                  </span>
                  <RoyalButton type="submit" variant="gold" disabled={submitting}>
                    <Send size={13} />
                    <span>{submitting ? 'Sending...' : 'Dispatch'}</span>
                  </RoyalButton>
                </div>
              </form>
            </div>
          </EngravedCard>
        </div>
      </div>
    </section>
  );
}
