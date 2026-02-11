
// List of delivery companies with actual logos
export const DELIVERY_COMPANIES = [
    {
        id: 'yalidine',
        name: 'Yalidine',
        type: 'Express',
        region: 'Algeria',
        color: 'from-[#0066b2] to-[#004a82]',
        logoUrl: 'https://i.ibb.co/LhqZpP7/yalidine.png',
        fields: [
            { name: 'api_id', label: 'API ID', placeholder: 'Example: 123456', type: 'text' },
            { name: 'api_token', label: 'API Token', placeholder: 'Your Yalidine API Token', type: 'password' }
        ]
    },
    {
        id: 'guepex',
        name: 'Guepex',
        type: 'Express',
        region: 'Algeria',
        color: 'from-[#e30613] to-[#b3050f]',
        logoUrl: 'https://i.ibb.co/Xz9Z4h8/guepex.png',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your Guepex API Key', type: 'password' }
        ]
    },
    {
        id: 'zr_express_new',
        name: 'ZR Express (New)',
        type: 'Express',
        region: 'Algeria',
        color: 'from-[#fdb913] to-[#ca930f]',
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
        color: 'from-[#fdb913] to-[#ca930f]',
        logoUrl: 'https://i.ibb.co/K7zKxM2/zrexpress.png',
        fields: [
            { name: 'api_token', label: 'API Token', placeholder: 'Your ZR Express Token', type: 'password' },
            { name: 'api_key', label: 'API Key', placeholder: 'Your ZR Express Key', type: 'text' }
        ]
    },
    {
        id: 'abex',
        name: 'Abex express',
        type: 'Express',
        region: 'Algeria',
        color: 'from-[#1d1d1b] to-[#000000]',
        logoUrl: 'https://i.ibb.co/mHq3zNR/abex.png',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your Abex API Key', type: 'password' },
            { name: 'secret_key', label: 'Secret Key', placeholder: 'Your Abex Secret Key', type: 'password' }
        ]
    },
    {
        id: 'maystro',
        name: 'Maystro Delivery',
        type: 'Delivery',
        region: 'Algeria',
        color: 'from-[#1e3a8a] to-[#1e3a8a]',
        logoUrl: 'https://i.ibb.co/r7J8Z0V/maystro.png',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your Maystro API Key', type: 'password' }
        ]
    },
    {
        id: 'noest',
        name: 'Noest Express',
        type: 'Express',
        region: 'Algeria',
        color: 'from-[#a91314] to-[#8a0f10]',
        logoUrl: 'https://noest-dz.com/assets/img/logo_colors_new.png',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your Noest API Key', type: 'password' },
            { name: 'client_id', label: 'Client ID', placeholder: 'Your Client ID', type: 'text' }
        ]
    },
    {
        id: 'elogistia',
        name: 'Elogistia',
        type: 'Logistics',
        region: 'Algeria',
        color: 'from-[#1f2937] to-[#111827]',
        logoUrl: 'https://elogistia.com/assets/images/elogistia-logo.svg?v=1.0',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your Elogistia API Key', type: 'password' }
        ]
    },
    {
        id: 'flash',
        name: 'Flash Delivery',
        type: 'Express',
        region: 'Algeria',
        color: 'from-[#ffcc00] to-[#e6b800]',
        logoUrl: 'https://flashdz.fr/FD_COLIS_WEB/ext/565656.png',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your Flash Delivery API Key', type: 'password' }
        ]
    },
    {
        id: 'rocket',
        name: 'Rocket Delivery',
        type: 'Express',
        region: 'Algeria',
        color: 'from-[#f44336] to-[#d32f2f]',
        logoUrl: 'https://www.rocket-dz.com/assets/img/logo_white.png',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your Rocket API Key', type: 'password' },
            { name: 'api_secret', label: 'API Secret', placeholder: 'Your Rocket API Secret', type: 'password' }
        ]
    },
    {
        id: 'anderson',
        name: 'Anderson E-commerce',
        type: 'National',
        region: 'Algeria',
        color: 'from-[#1e40af] to-[#1e3a8a]',
        logoUrl: 'https://www.anderson-ecommerce.com/img/anderson%20logo%202.png',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your Anderson API Key', type: 'password' }
        ]
    },
    {
        id: 'colireli',
        name: 'ColiReli',
        type: 'Courier',
        region: 'Algeria',
        color: 'from-[#e11d48] to-[#be123c]',
        logoUrl: 'https://colireli.com/uploads/company/0df86feb1b22038c0a07dad8bdc7e2a9.png',
        fields: [
            { name: 'api_key', label: 'API Key', placeholder: 'Your ColiReli API Key', type: 'password' },
            { name: 'api_secret', label: 'API Secret', placeholder: 'Your ColiReli API Secret', type: 'password' }
        ]
    },
    {
        id: 'express_algeria',
        name: 'ExpressAlgeria',
        type: 'Express',
        region: 'Algeria',
        color: 'from-[#2e7d32] to-[#1b5e20]',
        logoUrl: 'https://expressalgeria.com/logo.png',
        fields: [
            { name: 'token', label: 'Token', placeholder: 'Enter your Token', type: 'text' },
            { name: 'guid', label: 'GUID', placeholder: 'Enter your GUID', type: 'text' }
        ]
    },
];

export const OTHER_COMPANIES_NAMES = [
    "DHD Livraison", "FRET.Direct", "GoLivri", "MSM Go",
    "Packers", "Negmar Express", "RB Livraison", "AREEX Delivery",
    "Navex Delivery", "RM Express", "One Delivery", "On Time Express",
    "Allo Livraison", "DELIVRO MAIL", "OM Courrier Express", "Swift Express", "Imir Logistics",
    "Amana Speed Service", "Fast Delivery Fort DZ", "RJ360 Express", "RS Express",
    "VITRANS Express", "JO Express Time", "Lynx Express", "Jaguar Express", "SBL Express",
    "FZ DELIVERY", "Samex Express Delivery", "Chrono Rex", "OVRED",
    "GS Ecommerce Express", "Younex Express", "Zimou Express"
];

export const OTHER_COMPANIES = OTHER_COMPANIES_NAMES.map(name => ({
    id: name.toLowerCase().replace(/[^a-z0-9]/g, '_'),
    name: name,
    type: 'Delivery',
    region: 'Algeria',
    color: 'from-slate-400 to-slate-500',
    logoUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=f1f5f9&color=64748b&bold=true`,
    fields: [
        { name: 'api_key', label: 'API Key', placeholder: `Your ${name} API Key`, type: 'password' }
    ]
}));

export const ALL_COMPANIES = [...DELIVERY_COMPANIES, ...OTHER_COMPANIES];
