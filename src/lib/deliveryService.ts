
interface DeliveryCredentials {
    [key: string]: string;
}

interface TransferData {
    orderNumber: string;
    customerName: string;
    customerPhone: string;
    wilaya: string;
    commune: string;
    address: string;
    amount: number;
    items: any[];
    isStopDesk: boolean;
    notes?: string;
}

export const deliveryService = {
    async transferOrder(companyId: string, credentials: DeliveryCredentials, data: TransferData) {
        console.log(`Attempting transfer to ${companyId}...`, data);

        switch (companyId) {
            case 'yalidine':
                return this.transferToYalidine(credentials, data);
            case 'express_algeria':
                return this.transferToExpressAlgeria(credentials, data);
            case 'noest':
                return this.transferToNoest(credentials, data);
            default:
                // For other companies, we still acknowledge the internal update
                // but mark it as "Manual/Local" or throw a specific error
                throw new Error(`Integration for ${companyId} is not yet fully implemented for automated transfer.`);
        }
    },

    async transferToYalidine(credentials: DeliveryCredentials, data: TransferData) {
        const { api_id, api_token } = credentials;

        if (!api_id || !api_token) {
            throw new Error('Yalidine credentials (API ID and Token) are missing.');
        }

        // Proxy/CORS warning: Browser-side API calls to Yalidine might fail due to CORS.
        // In a real app, these should go through a backend proxy.
        // For this demonstration, we'll try the fetch and handle errors gracefully.

        const endpoint = 'https://api.yalidine.com/v1/parcels';

        // Mapped data for Yalidine
        const payload = [{
            order_id: data.orderNumber,
            firstname: data.customerName.split(' ')[0] || data.customerName,
            familyname: data.customerName.split(' ').slice(1).join(' ') || '.',
            contact_phone: data.customerPhone,
            address: data.address || '.',
            to_commune_name: data.commune,
            to_wilaya_name: data.wilaya,
            product_list: data.items.map(i => `${i.productName} (x${i.quantity})`).join(', '),
            price: data.amount,
            freeshipping: false,
            is_stopdesk: data.isStopDesk,
            has_exchange: false,
            weight: 1
        }];

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'X-API-ID': api_id,
                    'X-API-TOKEN': api_token,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || `Yalidine API error: ${response.statusText}`);
            }

            return await response.json();
        } catch (error: any) {
            console.error('Yalidine Transfer Error:', error);
            throw new Error(`Failed to send to Yalidine: ${error.message}. This might be a CORS issue if calling from browser.`);
        }
    },

    async transferToExpressAlgeria(credentials: DeliveryCredentials, data: TransferData) {
        const { token, guid } = credentials;
        if (!token || !guid) throw new Error('ExpressAlgeria credentials missing.');

        // Mock implementation for now as per their documentation placeholder
        console.log('Transferring to ExpressAlgeria with:', { token, guid, data });

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));

        return { success: true, message: 'Transferred to ExpressAlgeria (Simulated)' };
    },

    async transferToNoest(credentials: DeliveryCredentials, data: TransferData) {
        const { api_key, client_id } = credentials;
        // Map internal field names to Noest API names
        const api_token = api_key;
        const user_guid = client_id;

        if (!api_token || !user_guid) {
            throw new Error('Noest Express credentials (API Key and Client ID) are missing.');
        }

        const endpoint = 'https://app.noest-dz.com/api/public/create/order';

        // Helper to remove accents but keep case (for API fields)
        const sanitize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

        // Wilaya mapping (Noest uses IDs 1-48)
        const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
        const normalizedWilaya = normalize(data.wilaya);

        const wilayaMap: Record<string, number> = {
            'adrar': 1, 'chlef': 2, 'laghouat': 3, 'oum el bouaghi': 4, 'batna': 5, 'bejaia': 6,
            'biskra': 7, 'bechar': 8, 'blida': 9, 'bouira': 10, 'tamanrasset': 11, 'tebessa': 12,
            'tlemcen': 13, 'tiaret': 14, 'tizi ouzou': 15, 'alger': 16, 'djelfa': 17, 'jijel': 18,
            'setif': 19, 'saida': 20, 'skikda': 21, 'sidi bel abbes': 22, 'annaba': 23, 'guelma': 24,
            'constantine': 25, 'medea': 26, 'mostaganem': 27, 'msila': 28, 'mascara': 29, 'ouargla': 30,
            'oran': 31, 'el bayadh': 32, 'illizi': 33, 'bordj bou arreridj': 34, 'boumerdes': 35,
            'el tarf': 36, 'tindouf': 37, 'tissemsilt': 38, 'el oued': 39, 'khenchela': 40, 'souk ahras': 41,
            'tipaza': 42, 'mila': 43, 'ain defla': 44, 'naama': 45, 'ain temouchent': 46, 'ghardaia': 47, 'relizane': 48,
            'el m\'ghair': 49, 'el meniaa': 50, 'ouled djellal': 51, 'bordj baji mokhtar': 52, 'beni abbes': 53,
            'timimoun': 54, 'touggourt': 55, 'djanet': 56, 'in salah': 57, 'in guezzam': 58
        };

        const wilayaId = wilayaMap[normalizedWilaya] || 16; // Default to Algiers (16) if not found

        // Format phone: Ensure exactly 10 digits starting with 0
        let phone = data.customerPhone.replace(/\D/g, '');
        if (phone.startsWith('213')) phone = '0' + phone.slice(3);
        if (phone.length === 9 && !phone.startsWith('0')) phone = '0' + phone;

        // Clean up commune
        let finalCommune = sanitize(data.commune || data.wilaya || 'Alger');
        if (finalCommune.toLowerCase() === 'alger centre') finalCommune = 'Alger-Centre';

        // Helper function for API call
        const sendToNoestAPI = async (payload: any) => {
            console.log('Sending payload to Noest:', payload);
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            const responseData = await response.json().catch(() => ({}));

            if (!response.ok) {
                const detailedErrors = responseData.errors
                    ? Object.entries(responseData.errors)
                        .map(([field, msgs]) => `${field}: ${(msgs as string[]).join(', ')}`)
                        .join(' | ')
                    : '';
                throw new Error(detailedErrors || responseData.message || responseData.error || `Noest API error: ${response.statusText}`);
            }

            return {
                ...responseData,
                tracking: responseData.tracking || responseData.barre_code || responseData.id || 'N/A'
            };
        };

        // Base payload construction
        const basePayload = {
            api_token,
            user_guid,
            reference: data.orderNumber,
            client: (data.customerName || 'Client').trim(),
            phone: phone,
            adresse: (data.address?.trim() || `${finalCommune} ${data.wilaya || ''}`.trim() || 'Alger').slice(0, 250),
            wilaya_id: wilayaId,
            commune: finalCommune,
            montant: Math.round(data.amount),
            produit: (data.items.map(i => `${i.productName}`).join(', ') || 'Produit').slice(0, 250),
            type_id: 1, // Delivery
            poids: 1,
            stock: 0,
            valide: 1,
            quantite: data.items.map(i => i.quantity).join(',') || '1'
        };

        // Retry logic for Stop Desk
        if (data.isStopDesk) {
            try {
                // Attempt 1: Try with assumed default station code (WilayaID + 'A')
                // This is a heuristic as Noest doesn't have a public station list API
                return await sendToNoestAPI({
                    ...basePayload,
                    stop_desk: 1,
                    station_code: `${wilayaId}A`,
                    remarque: (data.notes || '').slice(0, 250)
                });
            } catch (error) {
                console.warn('Stop Desk transfer failed with default station code, trying with empty code...', error);
                try {
                    // Attempt 2: Try with empty station code (some APIs allow this to pick default)
                    return await sendToNoestAPI({
                        ...basePayload,
                        stop_desk: 1,
                        station_code: '',
                        remarque: (data.notes || '').slice(0, 250)
                    });
                } catch (error2) {
                    console.warn('Stop Desk transfer failed with empty station code, reverting to Home + Note...', error2);
                    // Fallback to Home Delivery if station code fails
                }
            }
        }

        // Default / Fallback: Home Delivery (stop_desk=0)
        // If it was a failed Stop Desk attempt, we add a clear note
        const notePrefix = data.isStopDesk ? `[STOP DESK / BUREAU (${data.commune})] ` : '';
        return await sendToNoestAPI({
            ...basePayload,
            stop_desk: 0,
            station_code: '',
            remarque: (notePrefix + (data.notes || '')).slice(0, 250)
        });
    }
};
