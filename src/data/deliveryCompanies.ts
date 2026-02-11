
// List of delivery companies with actual logos and card styling matching the user's screenshot
export const DELIVERY_COMPANIES = [
    {
        id: 'yalidine_multi',
        name: 'Yalidine / Guepex / Yalitec et autres...',
        type: 'Multi',
        region: 'Algeria',
        bgColor: 'bg-rose-50/70',
        borderColor: 'border-rose-100',
        logoUrl: 'https://i.ibb.co/LhqZpP7/yalidine.png', // This could be a composite image later
        fields: [
            { name: 'api_id', label: 'API ID', placeholder: 'Example: 123456', type: 'text' },
            { name: 'api_token', label: 'API Token', placeholder: 'Your API Token', type: 'password' }
        ]
    },
    {
        id: 'zr_express_new',
        name: 'ZR Express (la nouvelle plateforme)',
        type: 'Express',
        region: 'Algeria',
        bgColor: 'bg-yellow-50/70',
        borderColor: 'border-yellow-100',
        logoUrl: 'https://i.ibb.co/K7zKxM2/zrexpress.png',
        fields: [
            { name: 'api_token', label: 'API Token', placeholder: 'Your ZR Express Token', type: 'password' },
            { name: 'api_key', label: 'API Key', placeholder: 'Your ZR Express Key', type: 'text' }
        ]
    },
    {
        id: 'zr_express',
        name: 'ZR Express',
        type: 'Express',
        region: 'Algeria',
        bgColor: 'bg-yellow-50/70',
        borderColor: 'border-yellow-100',
        logoUrl: 'https://i.ibb.co/K7zKxM2/zrexpress.png',
        fields: [
            { name: 'api_token', label: 'API Token', placeholder: 'Your ZR Express Token', type: 'password' }
        ]
    },
    {
        id: 'abex',
        name: 'Abex express',
        type: 'Express',
        region: 'Algeria',
        bgColor: 'bg-purple-50/70',
        borderColor: 'border-purple-100',
        logoUrl: 'https://i.ibb.co/mHq3zNR/abex.png',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your Abex API Key', type: 'password' }
        ]
    },
    {
        id: 'colireli',
        name: 'ColiReli',
        type: 'Courier',
        region: 'Algeria',
        bgColor: 'bg-blue-50/70',
        borderColor: 'border-blue-100',
        logoUrl: 'https://colireli.com/uploads/company/0df86feb1b22038c0a07dad8bdc7e2a9.png',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your ColiReli API Key', type: 'password' }
        ]
    },
    {
        id: 'isr_services',
        name: 'ISR Services',
        type: 'Services',
        region: 'Algeria',
        bgColor: 'bg-orange-50/70',
        borderColor: 'border-orange-100',
        logoUrl: 'https://isr-services.com/wp-content/uploads/2021/04/logo-isr.png',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your ISR API Key', type: 'password' }
        ]
    },
    {
        id: 'leopard_express',
        name: 'Leopard Express',
        type: 'Express',
        region: 'Algeria',
        bgColor: 'bg-yellow-50/70',
        borderColor: 'border-yellow-100',
        logoUrl: 'https://leopard-express.dz/assets/img/logo.png',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your Leopard API Key', type: 'password' }
        ]
    },
    {
        id: 'ecom_delivery',
        name: 'E-com Delivery',
        type: 'Delivery',
        region: 'Algeria',
        bgColor: 'bg-rose-50/70',
        borderColor: 'border-rose-100',
        logoUrl: '',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your E-com API Key', type: 'password' }
        ]
    },
    {
        id: 'flash',
        name: 'Flash Delivery',
        type: 'Express',
        region: 'Algeria',
        bgColor: 'bg-yellow-50/70',
        borderColor: 'border-yellow-100',
        logoUrl: 'https://flashdz.fr/FD_COLIS_WEB/ext/565656.png',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your Flash API Key', type: 'password' }
        ]
    },
    {
        id: 'noest',
        name: 'NOEST Express',
        type: 'Express',
        region: 'Algeria',
        bgColor: 'bg-blue-50/70',
        borderColor: 'border-blue-100',
        logoUrl: 'https://noest-dz.com/assets/img/logo_colors_new.png',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your Noest API Key', type: 'password' }
        ]
    },
    {
        id: 'elogistia',
        name: 'Elogistia',
        type: 'Logistics',
        region: 'Algeria',
        bgColor: 'bg-purple-50/70',
        borderColor: 'border-purple-100',
        logoUrl: 'https://elogistia.com/assets/images/elogistia-logo.svg?v=1.0',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your Elogistia API Key', type: 'password' }
        ]
    },
    {
        id: '48hr_express',
        name: '48HR courrier express',
        type: 'Express',
        region: 'Algeria',
        bgColor: 'bg-slate-50/70',
        borderColor: 'border-slate-100',
        logoUrl: '',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your 48HR API Key', type: 'password' }
        ]
    },
    {
        id: 'anderson',
        name: 'Anderson National Express',
        type: 'National',
        region: 'Algeria',
        bgColor: 'bg-rose-50/70',
        borderColor: 'border-rose-100',
        logoUrl: 'https://www.anderson-ecommerce.com/img/anderson%20logo%202.png',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your Anderson API Key', type: 'password' }
        ]
    },
    {
        id: 'dhd_livraison',
        name: 'DHD Livraison',
        type: 'Livraison',
        region: 'Algeria',
        bgColor: 'bg-yellow-50/70',
        borderColor: 'border-yellow-100',
        logoUrl: 'https://dhd-livraison.com/assets/img/logo.png',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your DHD API Key', type: 'password' }
        ]
    },
    {
        id: 'expedia_chrono',
        name: 'Expedia Chrono',
        type: 'Chrono',
        region: 'Algeria',
        bgColor: 'bg-emerald-50/70',
        borderColor: 'border-emerald-100',
        logoUrl: '',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your Expedia API Key', type: 'password' }
        ]
    },
    {
        id: 'fret_direct',
        name: 'FRET.Direct',
        type: 'Direct',
        region: 'Algeria',
        bgColor: 'bg-blue-50/70',
        borderColor: 'border-blue-100',
        logoUrl: '',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your FRET API Key', type: 'password' }
        ]
    },
    {
        id: 'golivri',
        name: 'GoLivri',
        type: 'Delivery',
        region: 'Algeria',
        bgColor: 'bg-rose-50/70',
        borderColor: 'border-rose-100',
        logoUrl: 'https://golivri.com/assets/img/logo.png',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your GoLivri API Key', type: 'password' }
        ]
    },
    {
        id: 'msm_go',
        name: 'MSM Go',
        type: 'Delivery',
        region: 'Algeria',
        bgColor: 'bg-yellow-50/70',
        borderColor: 'border-yellow-100',
        logoUrl: '',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your MSM API Key', type: 'password' }
        ]
    },
    {
        id: 'rocket',
        name: 'Rocket Delivery',
        type: 'Delivery',
        region: 'Algeria',
        bgColor: 'bg-rose-50/70',
        borderColor: 'border-rose-100',
        logoUrl: 'https://www.rocket-dz.com/assets/img/logo_white.png',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your Rocket API Key', type: 'password' }
        ]
    },
    {
        id: 'packers',
        name: 'Packers',
        type: 'Delivery',
        region: 'Algeria',
        bgColor: 'bg-yellow-50/70',
        borderColor: 'border-yellow-100',
        logoUrl: '',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your Packers API Key', type: 'password' }
        ]
    },
    {
        id: 'world_express',
        name: 'World Express',
        type: 'Express',
        region: 'Algeria',
        bgColor: 'bg-blue-50/70',
        borderColor: 'border-blue-100',
        logoUrl: '',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your World API Key', type: 'password' }
        ]
    },
    {
        id: 'maystro',
        name: 'Maystro Delivery',
        type: 'Delivery',
        region: 'Algeria',
        bgColor: 'bg-blue-50/70',
        borderColor: 'border-blue-100',
        logoUrl: 'https://i.ibb.co/r7J8Z0V/maystro.png',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your Maystro API Key', type: 'password' }
        ]
    },
    {
        id: 'ups',
        name: 'UPS',
        type: 'Global',
        region: 'Global',
        bgColor: 'bg-yellow-50/70',
        borderColor: 'border-yellow-100',
        logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/b3/UPS_logo_2014.svg',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your UPS API Key', type: 'password' }
        ]
    }
];

export const OTHER_COMPANIES_NAMES = [
    "Negmar Express", "RB Livraison", "AREEX Delivery",
    "Navex Delivery", "RM Express", "One Delivery", "On Time Express",
    "Allo Livraison", "DELIVRO MAIL", "OM Courrier Express", "Swift Express", "Imir Logistics",
    "Amana Speed Service", "Fast Delivery Fort DZ", "RJ360 Express", "RS Express",
    "VITRANS Express", "JO Express Time", "Lynx Express", "Jaguar Express", "SBL Express",
    "FZ DELIVERY", "Samex Express Delivery", "Chrono Rex", "OVRED",
    "Aranex Express", "GS Ecommerce Express", "Younex Express", "Zimou Express"
];

const COLORS = [
    { bg: 'bg-rose-50/70', border: 'border-rose-100' },
    { bg: 'bg-yellow-50/70', border: 'border-yellow-100' },
    { bg: 'bg-blue-50/70', border: 'border-blue-100' },
    { bg: 'bg-purple-50/70', border: 'border-purple-100' },
    { bg: 'bg-emerald-50/70', border: 'border-emerald-100' },
    { bg: 'bg-orange-50/70', border: 'border-orange-100' },
    { bg: 'bg-slate-50/70', border: 'border-slate-100' },
];

export const OTHER_COMPANIES = OTHER_COMPANIES_NAMES.map((name, index) => ({
    id: name.toLowerCase().replace(/[^a-z0-9]/g, '_'),
    name: name,
    type: 'Delivery',
    region: 'Algeria',
    bgColor: COLORS[index % COLORS.length].bg,
    borderColor: COLORS[index % COLORS.length].border,
    logoUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=ffffff&color=000000&bold=true`,
    fields: [
        { name: 'api_key', label: 'API Key', placeholder: `Your ${name} API Key`, type: 'password' }
    ]
}));

export const ALL_COMPANIES = [...DELIVERY_COMPANIES, ...OTHER_COMPANIES];
