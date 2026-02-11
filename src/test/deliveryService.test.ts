
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { deliveryService } from '../lib/deliveryService';

// Stub global fetch
const mockFetch = vi.fn();
vi.stubGlobal('fetch', mockFetch);

describe('deliveryService.transferToNoest', () => {
    const mockCredentials = { api_key: 'test_key', client_id: 'test_client' };
    const mockData = {
        orderNumber: 'ORD-123',
        customerName: 'John Doe',
        customerPhone: '0550123456',
        wilaya: 'Alger',
        commune: 'Alger Centre',
        address: '123 Fake St',
        amount: 1000,
        items: [{ productName: 'Product A', quantity: 1 }],
        isStopDesk: false,
        notes: 'Test note'
    };

    beforeEach(() => {
        mockFetch.mockReset();
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    it('should successfully transfer a Home Delivery order', async () => {
        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ tracking: 'TRACK123', success: true })
        });

        const result = await deliveryService.transferOrder('noest', mockCredentials, { ...mockData, isStopDesk: false });

        expect(result).toEqual({ tracking: 'TRACK123', success: true });

        const callArgs = mockFetch.mock.calls[0][1];
        const body = JSON.parse(callArgs.body);
        expect(body.stop_desk).toBe(0);
    });

    it('should successfully transfer a Stop Desk order (attempt 1 succeeds)', async () => {
        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ tracking: 'TRACK456', success: true })
        });

        const result = await deliveryService.transferOrder('noest', mockCredentials, { ...mockData, isStopDesk: true });

        expect(result).toEqual({ tracking: 'TRACK456', success: true });

        const callArgs = mockFetch.mock.calls[0][1];
        const body = JSON.parse(callArgs.body);
        expect(body.stop_desk).toBe(1);
        expect(body.station_code).toBe('16A'); // Default for Alger
    });

    it('should retry with fallback if attempted Stop Desk delivery fails', async () => {
        // Attempt 1 fails
        mockFetch.mockResolvedValueOnce({
            ok: false,
            statusText: 'Bad Request',
            json: async () => ({ error: 'Invalid station code' })
        });

        // Attempt 2 succeeds (Fallback)
        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ tracking: 'TRACK789', success: true })
        });

        const result = await deliveryService.transferOrder('noest', mockCredentials, { ...mockData, isStopDesk: true });

        expect(result).toEqual({ tracking: 'TRACK789', success: true });

        expect(mockFetch).toHaveBeenCalledTimes(2);

        // Check Attempt 2 payload
        const retryCallArgs = mockFetch.mock.calls[1][1];
        const body = JSON.parse(retryCallArgs.body);
        expect(body.stop_desk).toBe(0); // Fallback to Home
        expect(body.remarque).toContain('[STOP DESK');
    });

    it('should handle new wilayas like In Guezzam (58)', async () => {
        mockFetch.mockResolvedValue({
            ok: true,
            json: async () => ({ tracking: 'TRACK_NEW' })
        });

        const newData = { ...mockData, wilaya: 'In Guezzam', isStopDesk: false };
        await deliveryService.transferOrder('noest', mockCredentials, newData);

        const callArgs = mockFetch.mock.calls[0][1];
        const body = JSON.parse(callArgs.body);
        expect(body.wilaya_id).toBe(58);
    });
});
