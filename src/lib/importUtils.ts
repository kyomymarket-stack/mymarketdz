export const parseCSV = (csvText: string): Promise<Record<string, any>[]> => {
    return new Promise((resolve, reject) => {
        try {
            const lines = csvText.split(/\r?\n/).filter(line => line.trim() !== '');
            if (lines.length < 2) {
                resolve([]);
                return;
            }

            const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
            const results: Record<string, any>[] = [];

            for (let i = 1; i < lines.length; i++) {
                const line = lines[i];
                // Handle quotes and commas properly-ish (simple parser)
                // This regex splits by comma but respects quotes
                // Handle quotes and commas properly-ish (simple parser)

                // Fallback for simple split if regex fails or matches oddly, 
                // but let's try a simpler approach for now to avoid overcomplicating without a library.
                // A robust CSV parser is complex. Let's start with a basic split and assume simple CSVs.
                // Or better, a slightly more robust regex split.

                // Standard CSV split handling quotes:
                const rowValues: string[] = [];
                let currentVal = '';
                let inQuotes = false;

                for (let charIndex = 0; charIndex < line.length; charIndex++) {
                    const char = line[charIndex];
                    if (char === '"') {
                        inQuotes = !inQuotes;
                    } else if (char === ',' && !inQuotes) {
                        rowValues.push(currentVal.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));
                        currentVal = '';
                    } else {
                        currentVal += char;
                    }
                }
                rowValues.push(currentVal.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));

                const obj: Record<string, any> = {};
                headers.forEach((header, index) => {
                    obj[header] = rowValues[index] || '';
                });
                results.push(obj);
            }
            resolve(results);
        } catch (error) {
            reject(error);
        }
    });
};
