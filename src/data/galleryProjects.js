// Public illustrations have their own URLs so long-lived texture caches
// cannot put an old operational screenshot back into a private project card.
export const PRIVATE_OFFICE_COVER = {
    front: '/textures/gallery/private-office.webp',
    painted: '/textures/gallery/private-office_painted.webp',
};

export const UNIQUE_PROJECTS = [
    {
        id: 'eastlandbalitour',
        title: 'Eastland Bali Tour',
        front: '/textures/gallery/eastlandbalitour.webp',
        painted: '/textures/gallery/eastlandbalitour_painted.webp',
        url: 'https://eastlandbalitour.com/',
        description: 'Travellers compare Bali tour packages, read destination guides and choose a booking option. Danis built the site with WordPress and Elementor.',
        techStack: ['/textures/gallery/wordpresslogo.webp', '/textures/gallery/elementorlogo.webp']
    },
    {
        id: 'intimassurya',
        title: 'Intimas Surya',
        front: '/textures/gallery/intimassurya.webp',
        painted: '/textures/gallery/intimassurya_painted.webp',
        url: 'https://intimassurya.com/',
        description: 'A corporate website for Intimas Surya built with Laravel & PHP, showcasing professional services, company profile, and business solutions.',
        techStack: ['/textures/gallery/laravel.webp', '/textures/gallery/phplogo.webp']
    },
    {
        id: 'iragacoffe',
        title: 'Iraga Coffee',
        front: '/textures/gallery/iragacoffe.webp',
        painted: '/textures/gallery/iragacoffe_painted.webp',
        url: 'https://www.iragacoffee.com/',
        description: 'At Iraga Coffee, staff scan loyalty stamps at the counter. Members can check their rewards online. Danis built the membership pages and scanner with Laravel, React and Tailwind CSS.',
        techStack: ['/textures/gallery/laravel.webp', '/textures/gallery/phplogo.webp', '/textures/gallery/reactlogo.webp', '/textures/gallery/tailwindlogo.webp']
    },
    {
        id: 'maguro',
        title: 'Maguro Ubud',
        front: '/textures/gallery/maguro.webp',
        painted: '/textures/gallery/maguro_painted.webp',
        url: 'https://maguroubud.com/',
        description: 'A restaurant and business website for Maguro Ubud built with Laravel, PHP & Tailwind, showcasing their menu, services, and authentic dining experience.',
        techStack: ['/textures/gallery/laravel.webp', '/textures/gallery/phplogo.webp', '/textures/gallery/tailwindlogo.webp']
    },
    {
        id: 'padiconsulting',
        title: 'Padiconsulting',
        front: '/textures/gallery/padiconsulting.webp',
        painted: '/textures/gallery/padiconsulting_painted.webp',
        url: 'https://padiconsulting.id/',
        description: 'A professional consulting firm website built with Laravel & PHP, delivering corporate services, expertise, and client solutions.',
        techStack: ['/textures/gallery/laravel.webp', '/textures/gallery/phplogo.webp']
    },
    {
        id: 'puelldayspa',
        title: 'Puell Day SPA',
        front: '/textures/gallery/puelldayspa.webp',
        painted: '/textures/gallery/puelldayspa_painted.webp',
        url: 'https://puelladayspa.com/',
        description: 'A serene spa and wellness website for Puell Day SPA built with WordPress & Elementor, offering beauty treatments, therapy packages, and relaxation services.',
        techStack: ['/textures/gallery/wordpresslogo.webp', '/textures/gallery/elementorlogo.webp']
    },
    {
        id: 'rajyamuna',
        title: 'RajYamuna School',
        front: '/textures/gallery/rajyamuna.webp',
        painted: '/textures/gallery/rajyamuna_painted.webp',
        url: 'https://www.rajyamuna.sch.id/',
        description: 'An educational institution website for RajYamuna School built with Laravel, PHP & Tailwind, featuring academic programs, student resources, and school information.',
        techStack: ['/textures/gallery/laravel.webp', '/textures/gallery/phplogo.webp', '/textures/gallery/tailwindlogo.webp']
    },
    {
        id: 'samayaspa',
        title: 'Samaya SPA Bali',
        front: '/textures/gallery/samayaspa.webp',
        painted: '/textures/gallery/samayaspa_painted.webp',
        url: 'https://ssamayaspabali.com/',
        description: 'A luxury spa website for Samaya SPA Bali built with WordPress & Elementor, promoting wellness packages, therapeutic treatments, and relaxation experiences.',
        techStack: ['/textures/gallery/wordpresslogo.webp', '/textures/gallery/elementorlogo.webp']
    },
    {
        id: 'blackbaliparedise',
        title: 'Black Bali Paradise',
        front: '/textures/gallery/blackbaliparedise.webp',
        painted: '/textures/gallery/blackbaliparedise_painted.webp',
        url: '#',
        description: 'A resort and villa website for Black Bali Paradise built with WordPress & Elementor, showcasing premium accommodations and authentic Balinese hospitality.',
        techStack: ['/textures/gallery/wordpresslogo.webp', '/textures/gallery/elementorlogo.webp']
    },
    // ---- Client Projects (Private) ----
    {
        id: 'clinico',
        title: 'Clinico',
        front: '/textures/gallery/clinico.webp',
        painted: '/textures/gallery/clinico_painted.webp',
        url: '#',
        description: 'A comprehensive clinic management system built with Go, React, Tailwind & PostgreSQL, handling patient records, appointments, and medical history tracking.',
        techStack: ['/textures/gallery/golang.webp', '/textures/gallery/reactlogo.webp', '/textures/gallery/tailwindlogo.webp', '/textures/gallery/psql.webp']
    },
    {
        id: 'kostmanager',
        title: 'Kost Manager',
        front: '/textures/gallery/kostmanager.webp',
        painted: '/textures/gallery/kostmanager_painted.webp',
        url: '#',
        description: 'A boarding house management system built with Laravel, PHP & Tailwind for landlords to manage tenants, track payments, and handle property operations.',
        techStack: ['/textures/gallery/laravel.webp', '/textures/gallery/phplogo.webp', '/textures/gallery/tailwindlogo.webp']
    },
    {
        id: 'mahaputra',
        title: 'Mahaputra Sejahtera',
        ...PRIVATE_OFFICE_COVER,
        url: '#',
        description: 'Danis built a private internal dashboard for Mahaputra Sejahtera. Staff manage employee records, payroll, purchases and inventory across business units in one Laravel and React application.',
        techStack: ['/textures/gallery/laravel.webp', '/textures/gallery/phplogo.webp', '/textures/gallery/reactlogo.webp', '/textures/gallery/tailwindlogo.webp']
    },
    {
        id: 'managementprint',
        title: 'Data Management',
        ...PRIVATE_OFFICE_COVER,
        url: '#',
        description: 'A printer fleet management system built with Next.js, React, Tailwind & Firebase for tracking, monitoring, and optimizing printing operations.',
        techStack: ['/textures/gallery/nextjs.webp', '/textures/gallery/reactlogo.webp', '/textures/gallery/tailwindlogo.webp', '/textures/gallery/firebaselogo.webp']
    },
];
