
import { useState } from 'react';
import { FileSpreadsheet, Check, AlertCircle, RefreshCw, Settings, X, Copy, ExternalLink, HelpCircle } from 'lucide-react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { cn } from '../lib/utils';

interface GoogleSheetsSyncProps {
    data: any[];
    dataType: 'orders' | 'customers' | 'products' | 'abandoned_orders';
    sheetName?: string;
    onSync?: () => void;
}

export function GoogleSheetsSync({ data, dataType, sheetName, onSync }: GoogleSheetsSyncProps) {
    // --- STATE ---

    // Config Views
    const [showConfigModal, setShowConfigModal] = useState(false);
    const [showCodeSnippet, setShowCodeSnippet] = useState(false);

    // Data State
    const [scriptUrl, setScriptUrl] = useState(
        localStorage.getItem(`google_script_url_${dataType}`) ||
        localStorage.getItem('google_script_url') || ''
    );
    const [spreadsheetId, setSpreadsheetId] = useState(
        localStorage.getItem(`google_spreadsheet_id_${dataType}`) ||
        localStorage.getItem('google_spreadsheet_id') || ''
    );

    // Sync State
    const [syncing, setSyncing] = useState(false);
    const [lastSync, setLastSync] = useState<string | null>(
        localStorage.getItem(`sheets_${dataType}_lastSync`)
    );
    const [syncStatus, setSyncStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');

    // --- COMPUTED ---
    const isConnected = !!scriptUrl;

    // --- HANDLERS ---

    const handleConnectClick = () => {
        setShowConfigModal(true);
    };

    const handleDisconnect = () => {
        setScriptUrl('');
        setSpreadsheetId('');
        localStorage.removeItem(`google_script_url_${dataType}`);
        localStorage.removeItem(`google_spreadsheet_id_${dataType}`);
        setSyncStatus('idle');
    };

    const handleSaveScriptUrl = () => {
        if (!scriptUrl) {
            setErrorMessage("Script URL cannot be empty.");
            return;
        }
        // Save as default for this type
        localStorage.setItem(`google_script_url_${dataType}`, scriptUrl);
        localStorage.setItem(`google_spreadsheet_id_${dataType}`, spreadsheetId);

        // Also save as global fallback if not set
        if (!localStorage.getItem('google_script_url')) {
            localStorage.setItem('google_script_url', scriptUrl);
        }
        if (spreadsheetId && !localStorage.getItem('google_spreadsheet_id')) {
            localStorage.setItem('google_spreadsheet_id', spreadsheetId);
        }

        setShowConfigModal(false);
        setErrorMessage("");
    };

    const syncToGoogleSheets = async () => {
        setSyncing(true);
        setSyncStatus('idle');
        setErrorMessage('');

        try {
            if (!scriptUrl) throw new Error("No Script URL configured");

            const syncData = prepareDataForSync(data);
            const targetSheetName = sheetName || (dataType.charAt(0).toUpperCase() + dataType.slice(1));

            // Use fetch with no-cors or cors depending on deployment
            // GAS Web App "Execute as: Me", "Who has access: Anyone" supports CORS usually.
            // If we use 'no-cors', we can't read the response, but it works for fire-and-forget.
            // However, we want to know if it failed.
            // We'll try standard CORS first. 

            const payload = {
                spreadsheetId: spreadsheetId,
                sheetName: targetSheetName,
                data: syncData,
                timestamp: new Date().toISOString()
            };

            const response = await fetch(scriptUrl, {
                method: 'POST',
                // transform request to text/plain to avoid preflight OPTIONs if possible in some setups,
                // but application/json is standard. GAS requires 'Content-Type': 'text/plain;charset=utf-8' workaround sometimes to avoid preflight issues?
                // Let's stick to standard behavior first, but use text/plain to avoid preflight if complex headers are not needed.
                // GAS *doPost* reads postData.contents.
                headers: {
                    "Content-Type": "text/plain;charset=utf-8",
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                throw new Error(`Server returned ${response.status} ${response.statusText}`);
            }

            const result = await response.json();
            if (result.status === 'error') {
                throw new Error(result.message || 'Unknown error from script');
            }

            const now = new Date().toISOString();
            setLastSync(now);
            localStorage.setItem(`sheets_${dataType}_lastSync`, now);
            setSyncStatus('success');
            if (onSync) onSync();
            setTimeout(() => setSyncStatus('idle'), 3000);
        } catch (error: any) {
            console.error('Error syncing:', error);
            setSyncStatus('error');
            setErrorMessage(error.message || 'Failed to sync. Ensure your script is deployed as "Anyone".');
        } finally {
            setSyncing(false);
        }
    };

    const prepareDataForSync = (rawData: any[]) => {
        if (rawData.length === 0) return [];
        const allKeys = Array.from(new Set(rawData.flatMap(item => Object.keys(item))));
        const headers = allKeys;
        const rows = rawData.map(item =>
            headers.map(key => {
                const value = item[key];
                if (value === null || value === undefined) return '';
                if (typeof value === 'object') return JSON.stringify(value);
                return String(value);
            })
        );
        return [headers, ...rows];
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        // Could show a toast here
    };

    const googleScriptCode = `
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);
  
  try {
    const jsonString = e.postData.contents;
    const payload = JSON.parse(jsonString);
    const spreadsheetId = payload.spreadsheetId;
    const sheetName = payload.sheetName || "Sheet1";
    const data = payload.data; 
    
    if (!data || !Array.isArray(data)) {
      throw new Error("Invalid data format");
    }

    let ss;
    if (spreadsheetId) {
      ss = SpreadsheetApp.openById(spreadsheetId);
    } else {
      ss = SpreadsheetApp.getActiveSpreadsheet();
    }
    
    let sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
    }
    
    sheet.clear();
    
    if (data.length > 0) {
      sheet.getRange(1, 1, data.length, data[0].length).setValues(data);
      
      // Formatting
      const headerRange = sheet.getRange(1, 1, 1, data[0].length);
      headerRange.setFontWeight('bold');
      headerRange.setBackground('#f3f4f6');
      
      for (let i = 1; i <= data[0].length; i++) {
        sheet.autoResizeColumn(i);
      }
    }
    
    return ContentService
      .createTextOutput(JSON.stringify({ "status": "success", "message": "Data synced" }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (e) {
    return ContentService
      .createTextOutput(JSON.stringify({ "status": "error", "message": e.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
`.trim();

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-xl font-bold text-gray-900">Google Sheets Sync</h2>
                    <p className="text-sm text-gray-500">Sync your {dataType.replace('_', ' ')} to Google Sheets</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setShowConfigModal(true)}>
                    <Settings className="w-5 h-5 text-gray-500" />
                </Button>
            </div>

            {errorMessage && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-start gap-2 text-sm animate-in slide-in-from-top-2">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <div className="flex-1">{errorMessage}</div>
                    <button onClick={() => setErrorMessage('')}><X size={16} /></button>
                </div>
            )}

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-6 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className={cn(
                            "w-12 h-12 rounded-full border flex items-center justify-center shrink-0",
                            isConnected ? "bg-green-50 border-green-100" : "bg-gray-50 border-gray-100"
                        )}>
                            <FileSpreadsheet className={cn(
                                "w-6 h-6",
                                isConnected ? "text-green-600" : "text-gray-400"
                            )} />
                        </div>
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold text-gray-900 text-base">
                                    {isConnected ? "Google Sheet Connected" : "Connect Google Sheet"}
                                </h3>
                                <span className={cn(
                                    "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider",
                                    isConnected ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                                )}>
                                    {isConnected ? 'Active' : 'Not Configured'}
                                </span>
                            </div>
                            <p className="text-sm text-gray-500">
                                {isConnected
                                    ? "Your account is linked via Web App URL"
                                    : "Link your sheet using a simple script"}
                            </p>
                        </div>
                    </div>
                    <div>
                        {isConnected ? (
                            <div className="flex items-center gap-2">
                                <Button
                                    onClick={syncToGoogleSheets}
                                    disabled={syncing}
                                    className={cn(
                                        "min-w-[100px]",
                                        syncStatus === 'success' ? "bg-green-600 hover:bg-green-700" : "bg-gray-900 hover:bg-black"
                                    )}
                                >
                                    {syncing ? <RefreshCw className="w-4 h-4 animate-spin mr-2" /> :
                                        syncStatus === 'success' ? <Check className="w-4 h-4 mr-2" /> :
                                            <RefreshCw className="w-4 h-4 mr-2" />}
                                    {syncing ? "Syncing..." : syncStatus === 'success' ? "Synced" : "Sync Now"}
                                </Button>
                                <Button variant="outline" size="icon" onClick={() => setShowConfigModal(true)} title="Settings">
                                    <Settings className="w-4 h-4" />
                                </Button>
                            </div>
                        ) : (
                            <Button onClick={handleConnectClick} className="bg-gray-900 text-white hover:bg-black">
                                Connect Sheet
                            </Button>
                        )}
                    </div>
                </div>
                {isConnected && lastSync && (
                    <div className="px-6 py-3 bg-gray-50 border-t border-gray-100 flex justify-between items-center text-xs text-gray-500">
                        <span>Last synced successfully</span>
                        <span>{new Date(lastSync).toLocaleString()}</span>
                    </div>
                )}
            </div>

            {showConfigModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-2xl mx-4 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold">Configure Google Sheet Sync</h3>
                            <button onClick={() => setShowConfigModal(false)}><X size={20} className="text-gray-400 hover:text-gray-600" /></button>
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <h4 className="font-semibold text-sm text-gray-900">Step 1: Add Script to Google Sheet</h4>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-blue-600 h-auto p-0 hover:bg-transparent"
                                        onClick={() => setShowCodeSnippet(!showCodeSnippet)}
                                    >
                                        {showCodeSnippet ? "Hide Code" : "Show Code"}
                                    </Button>
                                </div>
                                <p className="text-sm text-gray-600">
                                    Open your Google Sheet {'>'} Extensions {'>'} Apps Script. Paste this code:
                                </p>

                                {showCodeSnippet && (
                                    <div className="relative group">
                                        <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg text-xs overflow-x-auto font-mono">
                                            {googleScriptCode}
                                        </pre>
                                        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button size="sm" variant="secondary" onClick={() => copyToClipboard(googleScriptCode)}>
                                                <Copy className="w-3 h-3 mr-1" /> Copy
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-2">
                                <h4 className="font-semibold text-sm text-gray-900">Step 2: Deploy as Web App</h4>
                                <ol className="list-decimal list-inside text-sm text-gray-600 space-y-1 ml-1">
                                    <li>Click <strong>Deploy</strong> {'>'} <strong>New deployment</strong></li>
                                    <li>Select type: <strong>Web app</strong></li>
                                    <li>Description: "Sync"</li>
                                    <li>Execute as: <strong>Me</strong></li>
                                    <li>Who has access: <strong>Anyone</strong> (Important!)</li>
                                    <li>Click <strong>Deploy</strong> and copy the <strong>Web App URL</strong></li>
                                </ol>
                            </div>

                            <div className="space-y-4 bg-gray-50 p-4 rounded-lg border border-gray-100">
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-900">Step 3: Paste Web App URL</label>
                                    <Input
                                        value={scriptUrl}
                                        onChange={(e) => setScriptUrl(e.target.value)}
                                        placeholder="https://script.google.com/macros/s/..."
                                        className="bg-white font-mono text-xs"
                                    />
                                    <p className="text-xs text-gray-500">
                                        Paste the URL generated after deployment here.
                                    </p>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center gap-1">
                                        <label className="block text-sm font-medium text-gray-900">Spreadsheet ID (Optional)</label>
                                        <div className="group relative">
                                            <HelpCircle size={14} className="text-gray-400 cursor-help" />
                                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-gray-900 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                                                Found in URL: .../d/<strong>SPREADSHEET_ID</strong>/edit...
                                                Leave empty if the script is bound to the sheet.
                                            </div>
                                        </div>
                                    </div>
                                    <Input
                                        value={spreadsheetId}
                                        onChange={(e) => setSpreadsheetId(e.target.value)}
                                        placeholder="e.g. 1aBC...xYz"
                                        className="bg-white font-mono text-xs"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                {isConnected && (
                                    <Button variant="outline" className="text-red-600 border-red-100 hover:bg-red-50 mr-auto" onClick={() => { handleDisconnect(); setShowConfigModal(false); }}>
                                        Disconnect
                                    </Button>
                                )}
                                <Button variant="ghost" onClick={() => setShowConfigModal(false)}>Cancel</Button>
                                <Button onClick={handleSaveScriptUrl}>Save Connection</Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// Add these icons if they are missing or ensure lucide-react has them
