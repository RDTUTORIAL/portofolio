import { fullName, journey, journeyId, profiles, role } from '../src/data/profile.js'
import { UNIQUE_PROJECTS } from '../src/data/galleryProjects.js'
import { CONTENT_DATA } from '../src/components/canvas/rooms/Studio/contentData.js'

export const home = 'https://www.daniswara.cv/'
export const summary = `${fullName}, also known as Kadek Daniswara or Danis, is a software developer based in Badung, Bali, Indonesia. He builds business websites, custom web applications, operational dashboards and interactive 3D websites. He also offers AI and IoT integration.`

export const summaryId = `${fullName} (Danis) adalah software developer asal Badung, Bali, Indonesia. Layanannya meliputi pembuatan website bisnis, aplikasi web khusus, dashboard operasional, website 3D interaktif, serta integrasi AI dan IoT. Danis membuat website wisata Eastland Bali Tour dengan WordPress dan Elementor. Di Iraga Coffee, staf memindai stempel dan pelanggan bisa mengecek hadiah lewat akun mereka. Untuk Mahaputra Sejahtera, ia mengembangkan sistem internal untuk mengelola karyawan, penggajian, pembelian, dan stok.`

export const services = [
  {
    id: 'business-websites',
    name: 'Business websites',
    description: 'Danis builds company profiles, restaurant sites and tourism websites. Eastland Bali Tour is an example of a WordPress website for travellers planning a trip to Bali.',
    example: 'eastlandbalitour',
  },
  {
    id: 'web-applications',
    name: 'Custom web applications',
    description: 'Danis develops full-stack web applications with Laravel, PHP and React, including membership portals and tools for staff.',
    example: 'iragacoffe',
  },
  {
    id: 'dashboards',
    name: 'Operational dashboards',
    description: 'Danis builds internal tools for teams that manage staff, purchases and stock across several business units.',
    example: 'mahaputra',
  },
  {
    id: '3d-websites',
    name: 'Interactive 3D websites',
    description: 'Browser-based 3D experiences built with React, Three.js and WebGL. In this portfolio, visitors interact with 3D objects to explore software projects.',
  },
  {
    id: 'ai-integration',
    name: 'AI integration',
    description: 'Adding AI features to web applications and internal tools. To discuss a project, describe the task, the input data and how your team will check the results.',
  },
  {
    id: 'iot-integration',
    name: 'IoT integration',
    description: 'Connecting physical devices to software so a web application can receive and display device data. Danis works with Arduino, ESP boards and Raspberry Pi.',
  },
]

// A shareable Markdown copy uses the same public content as the HTML.
export function profileText() {
  const item = ({ id, title, name, description, url }) => {
    const external = url?.startsWith('https://') ? ` [Open project](${url})` : ''
    return `- [${title || name}](${home}?view=text#${id}) — ${description}${external}`
  }
  return [
    `# ${fullName} | ${role}`,
    '> ' + summary,
    '## Ringkasan dalam bahasa Indonesia',
    summaryId,
    journeyId,
    '## How Danis got started',
    ...Object.values(journey),
    '## Software development services',
    services.map(item).join('\n'),
    '## Websites and business software',
    UNIQUE_PROJECTS.map(item).join('\n'),
    '## Personal projects and experiments',
    CONTENT_DATA.map(item).join('\n'),
    '## Portfolio and contact',
    [
      `- [Interactive portfolio](${home})`,
      `- [Contact Danis](${home}card)`,
      `- [GitHub](${profiles.github})`,
      `- [WhatsApp](${profiles.whatsapp})`,
      `- [Telegram](${profiles.telegram})`,
      `- [Instagram](${profiles.instagram})`,
    ].join('\n'),
  ].join('\n\n') + '\n'
}
