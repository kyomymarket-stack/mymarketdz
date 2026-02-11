import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';

const SimpleButton = ({ label }: { label: string }) => <button>{label}</button>;

describe('SimpleButton', () => {
    it('renders the correct label', () => {
        render(<SimpleButton label="Click Me" />);
        expect(screen.getByText('Click Me')).toBeDefined();
    });
});
