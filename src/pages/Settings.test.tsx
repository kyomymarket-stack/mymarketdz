
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Settings from './Settings';

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(), // deprecated
        removeListener: vi.fn(), // deprecated
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
    })),
});

// Mock dependencies
vi.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: (key: string) => {
            const translations: Record<string, string> = {
                'settings.tabs.marketing': 'Marketing & Pixels',
                'settings.marketing.title': 'Marketing & Pixels',
                'settings.marketing.facebook': 'Facebook Pixel ID',
                'settings.marketing.tiktok': 'TikTok Pixel ID',
                'settings.marketing.google': 'Google Analytics ID',
                'settings.marketing.snapchat': 'Snapchat Pixel ID',
                'settings.save_success': 'Settings saved successfully',
            };
            return translations[key] || key;
        },
        i18n: {
            language: 'en',
            changeLanguage: vi.fn(),
        },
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

vi.mock('../context/StoreContext', () => ({
    useStore: () => ({
        settings: {
            facebookPixelId: '',
            tiktokPixelId: '',
            googleAnalyticsId: '',
            snapchatPixelId: '',
        },
        updateSettings: mockUpdateSettings,
        isLoading: false,
    }),
}));

vi.mock('../context/ToastContext', () => ({
    useToast: () => ({
        toast: mockToast,
    }),
}));

// Mock Supabase
vi.mock('../lib/supabase', () => ({
    supabase: {
        from: () => ({
            select: () => ({
                order: () => Promise.resolve({ data: [] }),
            }),
        }),
    },
}));

// Mock UI components that might cause issues
vi.mock('../components/ui/Modal', () => ({
    Modal: ({ children, isOpen }: any) => isOpen ? <div>{children}</div> : null,
}));

describe('Settings Page - Marketing Tab', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders marketing inputs and saves changes', async () => {
        render(<Settings />);

        // 1. Navigate to Marketing Tab
        // In the desktop sidebar, the buttons have text content. 
        // We'll search for the button with the label 'Marketing & Pixels'
        const marketingTab = screen.getAllByText('Marketing & Pixels').find(el => el.tagName.toLowerCase() === 'button');
        expect(marketingTab).toBeDefined();
        if (marketingTab) {
            fireEvent.click(marketingTab);
        }

        // 2. Check for Inputs
        expect(screen.getByText('Facebook Pixel ID')).toBeInTheDocument();
        expect(screen.getByText('TikTok Pixel ID')).toBeInTheDocument();
        expect(screen.getByText('Google Analytics ID')).toBeInTheDocument();
        expect(screen.getByText('Snapchat Pixel ID')).toBeInTheDocument();

        // 3. Enter values
        const fbInput = screen.getByLabelText('Facebook Pixel ID');
        const tiktokInput = screen.getByLabelText('TikTok Pixel ID');
        const googleInput = screen.getByLabelText('Google Analytics ID');
        const snapInput = screen.getByLabelText('Snapchat Pixel ID');

        fireEvent.change(fbInput, { target: { value: '1234567890' } });
        fireEvent.change(tiktokInput, { target: { value: 'TIKTOK12345' } });
        fireEvent.change(googleInput, { target: { value: 'G-ANALYTICS1' } });
        fireEvent.change(snapInput, { target: { value: 'SNAPPIXEL12' } });

        // 4. Save Settings
        const saveButton = screen.getByText('Save');
        fireEvent.click(saveButton);

        // 5. Verify updateSettings call
        await waitFor(() => {
            expect(mockUpdateSettings).toHaveBeenCalledWith(expect.objectContaining({
                facebookPixelId: '1234567890',
                tiktokPixelId: 'TIKTOK12345',
                googleAnalyticsId: 'G-ANALYTICS1',
                snapchatPixelId: 'SNAPPIXEL12',
            }));
        });

        // 6. Verify Success Toast
        expect(mockToast).toHaveBeenCalledWith('Settings saved successfully', 'success');
    });

    it('verifies pixel connection by injecting script', async () => {
        vi.useFakeTimers();
        render(<Settings />);

        // 1. Navigate to Marketing Tab
        const marketingTab = screen.getAllByText('Marketing & Pixels').find(el => el.tagName.toLowerCase() === 'button');
        if (marketingTab) {
            fireEvent.click(marketingTab);
        }

        // 2. Enter a Facebook Pixel ID
        const fbInput = screen.getByLabelText('Facebook Pixel ID');
        fireEvent.change(fbInput, { target: { value: '1234567890' } });

        // 3. Find and click the "Test/Activity" button
        // Since we don't have a label, we look for the button with the title "Test Facebook Pixel"
        const testButton = screen.getByTitle('Test Facebook Pixel');
        fireEvent.click(testButton);

        // 4. Expect init toast
        expect(mockToast).toHaveBeenCalledWith('Testing facebook pixel connection...', 'info');

        // 5. Mock the successful loading of the pixel script
        // The component polls every 100ms. We verify that after some time, it succeeds.
        // We simulate the pixel object appearing on the window
        (window as any).fbq = vi.fn();

        // 6. Advance timers to allow the interval to fire
        await vi.advanceTimersByTimeAsync(500);

        // 7. Verify success toast
        // Note: The actual success message format in Settings.tsx is `${type} Pixel connected successfully!`
        // We need to match that exactly.
        expect(mockToast).toHaveBeenCalledWith('Facebook Pixel connected successfully!', 'success');

        vi.useRealTimers();
    });
});
