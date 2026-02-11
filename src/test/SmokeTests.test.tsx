import { render, screen, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Settings from '../pages/Settings';
import Orders from '../pages/Orders';
import Dashboard from '../pages/Dashboard';
import DeliveryCompanies from '../pages/DeliveryCompanies';
import LandingPageCustomizer from '../pages/LandingPageCustomizer';
import Products from '../pages/Products';
import Shop from '../pages/Shop';
import { ColumnCustomizationProvider } from '../context/ColumnCustomizationContext';

// --- Mocks ---

// Window properties
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
    })),
});

window.ResizeObserver = vi.fn().mockImplementation(() => ({
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn(),
}));

Object.defineProperty(window, 'scrollTo', { value: vi.fn(), writable: true });

// Components
vi.mock('recharts', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...(actual as any),
        ResponsiveContainer: ({ children }: any) => <div style={{ width: 500, height: 300 }}>{children}</div>,
    };
});

vi.mock('../components/products/AIDesignAssistant', () => ({
    AIDesignAssistant: () => <div data-testid="ai-design-assistant">AI Design Assistant</div>
}));

vi.mock('../components/AlgeriaAddressForm', () => ({
    AlgeriaAddressForm: () => <div data-testid="algeria-address-form">Algeria Address Form</div>
}));

vi.mock('../components/LeadForm', () => ({
    LeadForm: () => <div data-testid="lead-form">Lead Form</div>
}));

vi.mock('../components/layout/PublicLayout', () => ({
    PublicLayout: ({ children }: any) => <div data-testid="public-layout">{children}</div>
}));

vi.mock('framer-motion', () => {
    const motion = new Proxy({}, {
        get: (_target, _prop) => {
            return ({ children, ...props }: any) => <div {...props}>{children}</div>;
        }
    });
    return {
        motion,
        AnimatePresence: ({ children }: any) => <>{children}</>,
        Reorder: {
            Group: ({ children }: any) => <div>{children}</div>,
            Item: ({ children }: any) => <div>{children}</div>,
        },
    };
});

// Hooks & Contexts
vi.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: (key: string) => key,
        i18n: { language: 'en', changeLanguage: vi.fn() },
    }),
}));

const mockUpdateSettings = vi.fn();
const mockUpdateProfile = vi.fn();
const mockToast = vi.fn();

vi.mock('../context/AuthContext', () => ({
    useAuth: () => ({
        profile: { id: 'test-user', role: 'ADMIN' },
        updateProfile: mockUpdateProfile,
    }),
}));

vi.mock('../context/ColumnCustomizationContext', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...(actual as any),
        useColumnCustomization: () => ({
            getColumns: () => [],
            updateColumns: vi.fn(),
            resetColumns: vi.fn(),
            toggleColumnVisibility: vi.fn(),
            reorderColumns: vi.fn(),
        }),
    };
});

vi.mock('../context/StoreContext', () => ({
    useStore: () => ({
        settings: {
            storeName: 'Test Store',
            currency: 'DZD',
            deliveryIntegrations: {},
            branding: { primaryColor: '#000000' },
            paymentMethods: {},
        },
        updateSettings: mockUpdateSettings,
        isLoading: false,
    }),
}));

vi.mock('../context/ToastContext', () => ({
    useToast: () => ({ toast: mockToast }),
}));

// Supabase
const mockSupabaseChain = {
    select: () => mockSupabaseChain,
    order: () => mockSupabaseChain,
    eq: () => mockSupabaseChain,
    neq: () => mockSupabaseChain,
    limit: () => mockSupabaseChain,
    in: () => mockSupabaseChain,
    gte: () => mockSupabaseChain,
    gt: () => mockSupabaseChain,
    single: () => Promise.resolve({ data: {} }),
    maybeSingle: () => Promise.resolve({ data: {} }),
    insert: () => mockSupabaseChain,
    update: () => mockSupabaseChain,
    delete: () => mockSupabaseChain,
    upload: () => Promise.resolve({ error: null }),
    getPublicUrl: () => ({ data: { publicUrl: 'http://example.com/image.jpg' } }),
    then: (resolve: any) => resolve({ data: [], count: 0, error: null }),
};

vi.mock('../lib/supabase', () => ({
    supabase: {
        from: () => mockSupabaseChain,
        storage: {
            from: () => mockSupabaseChain,
        },
        auth: {
            getSession: () => Promise.resolve({ data: { session: null }, error: null }),
            onAuthStateChange: () => ({ data: { subscription: { unsubscribe: vi.fn() } } }),
        }
    },
}));


describe('Smoke Tests', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders Settings page', async () => {
        await act(async () => {
            render(
                <MemoryRouter>
                    <Settings />
                </MemoryRouter>
            );
        });
        expect(screen.getByText('settings.title')).toBeInTheDocument();
    });

    it('renders Orders page', async () => {
        await act(async () => {
            render(
                <MemoryRouter>
                    <ColumnCustomizationProvider>
                        <Orders />
                    </ColumnCustomizationProvider>
                </MemoryRouter>
            );
        });
        expect(screen.getByText('common.orders')).toBeInTheDocument();
    });

    it('renders Dashboard page', async () => {
        await act(async () => {
            render(
                <MemoryRouter>
                    <Dashboard />
                </MemoryRouter>
            );
        });
        expect(screen.getByText(/Welcome back/i)).toBeInTheDocument();
    });

    it('renders DeliveryCompanies page', async () => {
        await act(async () => {
            render(
                <MemoryRouter>
                    <DeliveryCompanies />
                </MemoryRouter>
            );
        });
        expect(screen.getByText('delivery.ecosystem')).toBeInTheDocument();
    });

    it('renders LandingPageCustomizer page', async () => {
        await act(async () => {
            render(
                <MemoryRouter initialEntries={['/landing-pages/123']}>
                    <Routes>
                        <Route path="/landing-pages/:id" element={<LandingPageCustomizer />} />
                    </Routes>
                </MemoryRouter>
            );
        });
        expect(screen.getByText('landing_page_customizer.title')).toBeInTheDocument();
    });

    it('renders Products page', async () => {
        await act(async () => {
            render(
                <MemoryRouter>
                    <Products />
                </MemoryRouter>
            );
        });
        expect(screen.getByText('common.products')).toBeInTheDocument();
    });

    it('renders Shop page', async () => {
        await act(async () => {
            render(
                <MemoryRouter>
                    <Shop />
                </MemoryRouter>
            );
        });
        // Shop page renders PublicLayout which we mocked
        expect(screen.getByTestId('public-layout')).toBeInTheDocument();
    });
});
