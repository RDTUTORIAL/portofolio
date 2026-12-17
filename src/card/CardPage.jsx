import React, { createElement } from 'react';
import { fullName, profiles, role } from '../data/profile.js';
import {
  ArrowUpRight,
  Check,
  GithubLogo,
  InstagramLogo,
  ShareNetwork,
  TelegramLogo,
  WarningCircle,
  WhatsappLogo,
} from '@phosphor-icons/react/ssr';

const profileLinks = [
  {
    label: 'GitHub',
    detail: '@RDTUTORIAL',
    href: profiles.github,
    icon: GithubLogo,
  },
  {
    label: 'WhatsApp',
    detail: 'Direct message',
    href: profiles.whatsapp,
    icon: WhatsappLogo,
  },
  {
    label: 'Instagram',
    detail: '@kd.dnswra',
    href: profiles.instagram,
    icon: InstagramLogo,
  },
  {
    label: 'Telegram',
    detail: '@justinexx666',
    href: profiles.telegram,
    icon: TelegramLogo,
  },
];

function CardPage() {
  return (
    <div className="card-page">
      <a className="card-skip-link" href="#profile-links">
        Skip to profile links
      </a>

      <main className="card-sheet" aria-labelledby="card-name">
        <header className="card-toolbar" aria-label="Card actions">
          <button
            className="card-share card-share--idle"
            type="button"
            aria-label="Share this profile card"
            disabled
          >
            <ShareNetwork size={19} weight="bold" aria-hidden="true" />
            <Check size={19} weight="bold" aria-hidden="true" className="share-success" />
            <WarningCircle size={19} weight="bold" aria-hidden="true" className="share-error" />
            <span>Share</span>
          </button>
          <span className="card-live-region" aria-live="polite" aria-atomic="true" />
        </header>

        <div>
          <section className="card-profile" aria-label="Danis profile">
            <div className="card-profile__accent" aria-hidden="true" />
            <img
              className="card-profile__avatar"
              src="/textures/entrance/avatar_window.webp"
              width="1024"
              height="1024"
              alt="Hand-drawn illustration of Danis waving"
              decoding="async"
              fetchPriority="high"
            />

            <div className="card-profile__identity">
              <h1 id="card-name">DANIS<span className="card-visually-hidden"> — {fullName}</span></h1>
              <p className="card-profile__role">{role}</p>
            </div>

            <p className="card-profile__bio">
              Web engineering at the core, with curiosity stretching into AI, cybersecurity,
              IoT, and embedded systems.
            </p>

            <a className="card-primary-action" href="/">
              <span>Explore portfolio</span>
              <ArrowUpRight size={21} weight="bold" aria-hidden="true" />
            </a>
          </section>

          <section className="card-links" id="profile-links" aria-labelledby="profile-links-title">
            <h2 id="profile-links-title">Find me online</h2>

            <div className="card-link-list">
              {profileLinks.map(({ label, detail, href, icon }) => (
                <a
                  className="card-link-row"
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  key={label}
                >
                  {createElement(icon, {
                    className: 'card-link-row__icon',
                    size: 25,
                    weight: 'regular',
                    'aria-hidden': true,
                  })}
                  <span className="card-link-row__copy">
                    <strong>{label}</strong>
                    <span>{detail}</span>
                  </span>
                  <ArrowUpRight
                    className="card-link-row__arrow"
                    size={20}
                    weight="bold"
                    aria-hidden="true"
                  />
                  <span className="card-visually-hidden">Opens in a new tab</span>
                </a>
              ))}
            </div>
          </section>

          <aside className="card-story" aria-label="A note from Danis">
            <p>
              I started coding in grade 6, and kept turning curiosity into real systems.
            </p>
            <img
              src="/textures/about/awatarnachmurce.webp"
              width="1781"
              height="890"
              loading="lazy"
              decoding="async"
              alt="Hand-drawn illustration of Danis relaxing on a cloud"
            />
          </aside>
        </div>
      </main>
    </div>
  );
}

export default CardPage;
