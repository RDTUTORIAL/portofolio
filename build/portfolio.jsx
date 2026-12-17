import React from 'react'
import { home, services, summary, summaryId } from './content.js'
import { UNIQUE_PROJECTS } from '../src/data/galleryProjects.js'
import { CONTENT_DATA } from '../src/components/canvas/rooms/Studio/contentData.js'
import { fullName, journey, journeyId, profiles, role } from '../src/data/profile.js'

const image = home + 'og-image.webp'
const imageAlt = 'Danis’ interactive 3D developer portfolio'
const person = {
  '@type': 'Person',
  '@id': home + '#person',
  name: fullName,
  alternateName: ['Kadek Daniswara', 'Daniswara', 'Danis'],
  jobTitle: role,
  url: home,
  image: home + 'textures/entrance/avatar_window.webp',
  homeLocation: { '@type': 'Place', name: 'Badung, Bali, Indonesia' },
  sameAs: [profiles.github, profiles.instagram, profiles.telegram],
  knowsAbout: [
    'Software development', 'Full-stack web development', 'React', 'Laravel',
    'PHP', 'JavaScript', 'Next.js', 'Go', 'PostgreSQL', 'WordPress', 'WebGL', 'Three.js', 'Artificial intelligence',
    'Cybersecurity', 'Internet of Things', 'Embedded systems',
  ],
}

const personRef = { '@id': person['@id'] }
const serviceEntries = services.map(({ id, name, description, example }) => ({
  '@type': 'Service',
  '@id': home + '#' + id,
  name,
  description,
  provider: personRef,
  serviceOutput: example ? { '@id': home + '#' + example } : undefined,
}))
const projectEntries = [...UNIQUE_PROJECTS, ...CONTENT_DATA].map(({ id, title, description, url }) => ({
  '@type': 'CreativeWork',
  '@id': home + '#' + id,
  name: title,
  description,
  creator: personRef,
  url: url.startsWith('https://') ? url : undefined,
}))

export function Metadata({ card }) {
  const url = card ? home + 'card' : home
  const title = card
    ? `${fullName} | Danis · Profile & Contact`
    : `${fullName} | Software Developer in Bali`
  const description = card
    ? 'Connect with Kadek Daniswara (Danis), a creative software engineer in Bali. Find his portfolio, GitHub projects, WhatsApp, Instagram and Telegram.'
    : `${fullName} builds business websites, web apps, dashboards and 3D experiences in Bali. Explore his projects, AI integrations and IoT services.`
  const site = { '@type': 'WebSite', '@id': home + '#website', url: home, name: 'Danis Portfolio' }
  const page = {
    '@type': card ? 'ProfilePage' : 'WebPage',
    '@id': url + '#page',
    url, name: title, description, inLanguage: 'en',
    mainEntity: personRef,
    isPartOf: { '@id': site['@id'] },
  }
  const graph = [site, page, { ...person, description: card ? description : summary }]
  if (!card) {
    const entries = [...serviceEntries, ...projectEntries]
    page.mentions = entries.map(entry => ({ '@id': entry['@id'] }))
    graph.push(...entries)
  }
  const schema = { '@context': 'https://schema.org', '@graph': graph }

  return <>
    <title>{title}</title>
    <meta name="description" content={description} />
    <meta name="author" content={fullName} />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="canonical" href={url} />
    <meta property="og:type" content={card ? 'profile' : 'website'} />
    <meta property="og:site_name" content={site.name} />
    <meta property="og:url" content={url} />
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:image" content={image} />
    <meta property="og:image:width" content="1730" />
    <meta property="og:image:height" content="909" />
    <meta property="og:image:alt" content={imageAlt} />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content={title} />
    <meta name="twitter:description" content={description} />
    <meta name="twitter:image" content={image} />
    <meta name="twitter:image:alt" content={imageAlt} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{
      __html: JSON.stringify(schema).replaceAll('<', '\\u003c'),
    }} />
  </>
}

function Projects({ projects }) {
  return projects.map(({ id, title, description, url }) => (
    <article key={id}>
      <h3 id={id}>{url.startsWith('https://') ? <a href={url}>{title}</a> : title}</h3>
      <p>{description}</p>
    </article>
  ))
}

// The same portfolio is available to keyboard users and browsers without WebGL.
export function Portfolio() {
  return <main id="portfolio" tabIndex={-1}>
    <h1 id="person">{fullName}</h1>
    <p>{summary}</p>
    <details lang="id">
      <summary>Profil dan layanan dalam bahasa Indonesia</summary>
      <p>{summaryId}</p>
      <p>{journeyId}</p>
    </details>
    <nav aria-label="Portfolio sections">
      <a href="#services">Services</a> · <a href="#web">Web projects</a> ·{' '}
      <a href="#software">Personal projects</a> · <a href="#contact">Contact</a>
    </nav>

    <section id="services" aria-labelledby="services-title">
      <h2 id="services-title">What services does Danis offer?</h2>
      {services.map(service => {
        const example = UNIQUE_PROJECTS.find(project => project.id === service.example)
        return <div key={service.id}>
          <h3 id={service.id}>{service.name}</h3>
          <p>{service.description}{example && <> <a href={'#' + example.id}>View {example.title}</a></>}{' '}
            {service.id === '3d-websites' && <a href="/">Explore the 3D portfolio</a>}
          </p>
        </div>
      })}
    </section>

    <h2 id="contact">How can I contact Danis?</h2>
    <p>Send a project brief on <a href={profiles.whatsapp}>WhatsApp</a> or{' '}
      <a href={profiles.telegram}>Telegram</a>. Include what you want to build, who will
      use it and any tools it needs to work with.</p>
    <p><a href="/card">All contact links</a> · <a href={profiles.github}>GitHub projects</a></p>

    <h2 id="journey">How did Danis get started?</h2>
    {Object.entries(journey).map(([id, text]) => <p key={id}>{text}</p>)}

    <h2 id="web">Websites and business software</h2>
    <p>Danis works as a full-stack web developer across front-end interfaces, back-end
      services and databases. These projects range from public websites to internal systems.</p>
    <Projects projects={UNIQUE_PROJECTS} />

    <h2 id="software">Personal projects and experiments</h2>
    <p>Danis’s personal projects include a file manager, a game about
      Balinese culture and research tools for controlled security labs.</p>
    <Projects projects={CONTENT_DATA} />

    <a href="/">Open the interactive portfolio</a> · <a href="/card">View contact links</a> · <a href="/llms.txt">Plain text profile</a>
  </main>
}
