import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Icon } from '@/components/Icons';
import { ContactForm } from '@/components/site/ContactForm';
import { CONTACT } from '@/lib/types';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Tell VideoGiri about your wedding and receive a draft invitation website within 24 working hours. WhatsApp +91 87388 00007 or hello@videogiri.com.',
};

export default function ContactPage() {
  const waText = encodeURIComponent('Hi VideoGiri, I would like a wedding invitation website.');

  return (
    <>
      <section className="page-head paper-grain">
        <div className="wrap">
          <span className="eyebrow" data-reveal>Get started</span>
          <h1 data-reveal style={{ ['--delay' as string]: '80ms' }}>Tell us about your celebration</h1>
          <p className="lede" data-reveal style={{ ['--delay' as string]: '160ms' }}>
            Share a few details and we will send back a working draft of your invitation within
            24 working hours. No advance needed to see it.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 'var(--sp-5)' }}>
        <div className="wrap contact-grid">
          <div data-reveal>
            <Suspense fallback={null}>
              <ContactForm />
            </Suspense>
          </div>

          <div data-reveal style={{ ['--delay' as string]: '120ms' }}>
            <div className="section-head">
              <span className="eyebrow">Or reach us directly</span>
              <h2 style={{ fontSize: 'var(--t-lg)', marginTop: 'var(--sp-3)' }}>We answer quickly</h2>
            </div>

            <div className="contact-list">
              <div className="contact-item">
                <Icon name="i-whatsapp" />
                <div>
                  <strong>WhatsApp</strong>
                  <a href={`https://wa.me/${CONTACT.phoneRaw}?text=${waText}`} target="_blank" rel="noopener noreferrer">
                    {CONTACT.phone}
                  </a>
                </div>
              </div>
              <div className="contact-item">
                <Icon name="i-phone" />
                <div>
                  <strong>Phone</strong>
                  <a href={`tel:+${CONTACT.phoneRaw}`}>{CONTACT.phone}</a>
                </div>
              </div>
              <div className="contact-item">
                <Icon name="i-mail" />
                <div>
                  <strong>Email</strong>
                  <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
                </div>
              </div>
              <div className="contact-item">
                <Icon name="i-map" />
                <div>
                  <strong>Studio</strong>
                  <span>
                    SCO 209, Green Lotus Avenue,
                    <br />
                    Singpura Gate, Zirakpur,
                    <br />
                    Punjab 140603
                  </span>
                </div>
              </div>
              <div className="contact-item">
                <Icon name="i-clock" />
                <div>
                  <strong>Hours</strong>
                  <span>Monday to Saturday, 10am – 7pm IST</span>
                </div>
              </div>
            </div>

            <div style={{ marginTop: 'var(--sp-6)' }}>
              <a
                className="btn btn--gold"
                href={`https://wa.me/${CONTACT.phoneRaw}?text=${waText}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="i-whatsapp" width={17} height={17} />
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
