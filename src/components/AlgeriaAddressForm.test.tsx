import { render, screen, fireEvent } from '@testing-library/react';
import { AlgeriaAddressForm } from './AlgeriaAddressForm';
import { describe, it, expect, vi } from 'vitest';

// Mock react-i18next
vi.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: (key: string) => key,
        i18n: { language: 'en' }
    }),
}));

describe('AlgeriaAddressForm', () => {
    const mockOnChange = vi.fn();

    it('renders all mandatory fields with required attribute', () => {
        render(<AlgeriaAddressForm onChange={mockOnChange} />);

        const fullNameInput = screen.getByPlaceholderText('storefront.checkout.placeholders.full_name');
        expect(fullNameInput).toBeRequired();

        const phoneInput = screen.getByPlaceholderText('storefront.checkout.placeholders.phone');
        expect(phoneInput).toBeRequired();

        // Used combobox role for select elements
        const wilayaSelect = screen.getByRole('combobox', { name: /wilaya/i });
        expect(wilayaSelect).toBeRequired();

        // Address textarea
        const addressInput = screen.getByPlaceholderText('storefront.checkout.placeholders.address_home');
        expect(addressInput).toBeRequired();
    });

    it('calls onChange when inputs are modified', () => {
        render(<AlgeriaAddressForm onChange={mockOnChange} />);

        const fullNameInput = screen.getByPlaceholderText('storefront.checkout.placeholders.full_name');
        fireEvent.change(fullNameInput, { target: { value: 'John Doe', name: 'fullName' } });

        expect(mockOnChange).toHaveBeenCalled();
        expect(mockOnChange).toHaveBeenCalledWith(expect.objectContaining({
            fullName: 'John Doe'
        }));
    });

    it('enables commune select only after wilaya is selected', () => {
        render(<AlgeriaAddressForm onChange={mockOnChange} />);

        const communeSelect = screen.getByRole('combobox', { name: /commune/i });
        expect(communeSelect).toBeDisabled();

        const wilayaSelect = screen.getByRole('combobox', { name: /wilaya/i });
        fireEvent.change(wilayaSelect, { target: { value: 'Adrar', name: 'wilaya' } });

        expect(communeSelect).not.toBeDisabled();
    });
});
