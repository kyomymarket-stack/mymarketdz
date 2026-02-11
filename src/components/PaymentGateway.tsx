import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Loader2, ShieldCheck, Lock, AlertCircle, ExternalLink, Calendar, User, ArrowLeft } from 'lucide-react';
import { Button } from './ui/Button';
import { useStore } from '../context/StoreContext';

interface PaymentGatewayProps {
    orderId: string;
    orderNumber: string;
    amount: number;
    paymentMethod: 'card' | 'cod';
    customerName: string;
    customerPhone: string;
    onSuccess: () => void;
    onCancel: () => void;
}

export const PaymentGateway: React.FC<PaymentGatewayProps> = ({
    orderNumber,
    amount,
    customerName,
    customerPhone,
    onSuccess,
    onCancel
}) => {
    const { settings } = useStore();
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentStatus, setPaymentStatus] = useState<'pending' | 'card_input' | 'processing' | 'success' | 'failed'>('pending');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // Card details state
    const [cardDetails, setCardDetails] = useState({
        holderName: customerName,
        number: '',
        expiry: '',
        cvv: ''
    });

    const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 16) value = value.slice(0, 16);
        const formatted = value.replace(/(\d{4})(?=\d)/g, '$1 ');
        setCardDetails(prev => ({ ...prev, number: formatted }));
    };

    const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 4) value = value.slice(0, 4);
        if (value.length >= 2) {
            value = value.slice(0, 2) + '/' + value.slice(2);
        }
        setCardDetails(prev => ({ ...prev, expiry: value }));
    };

    const handleCVVChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/\D/g, '').slice(0, 3);
        setCardDetails(prev => ({ ...prev, cvv: value }));
    };

    const initiatePayment = async () => {
        setPaymentStatus('card_input');
    };

    const processPayment = async (e: React.FormEvent) => {
        e.preventDefault();

        // Basic validation
        if (cardDetails.number.replace(/\s/g, '').length < 16) {
            setErrorMessage('Numéro de carte invalide');
            return;
        }
        if (cardDetails.expiry.length < 5) {
            setErrorMessage('Date d\'expiration invalide');
            return;
        }
        if (cardDetails.cvv.length < 3) {
            setErrorMessage('CVV invalide');
            return;
        }

        setIsProcessing(true);
        setPaymentStatus('processing');
        setErrorMessage(null);

        try {
            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 2500));

            // Payment success simulation
            setPaymentStatus('success');
            setTimeout(() => {
                onSuccess();
            }, 1500);
        } catch (error) {
            console.error('Payment processing failed:', error);
            setPaymentStatus('failed');
            setErrorMessage((error as any).message || 'Le paiement a échoué. Veuillez réessayer.');
            setIsProcessing(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="max-w-lg w-full bg-white rounded-[32px] shadow-2xl overflow-hidden"
            >
                {/* Header */}
                <div className="bg-gradient-to-r from-emerald-500 to-green-600 p-8 text-white relative">
                    {paymentStatus === 'card_input' && (
                        <button
                            onClick={() => setPaymentStatus('pending')}
                            className="absolute left-6 top-8 p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
                        >
                            <ArrowLeft size={20} />
                        </button>
                    )}
                    <div className="flex items-center justify-center mb-4">
                        <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm rotate-3">
                            <CreditCard size={32} />
                        </div>
                    </div>
                    <h2 className="text-2xl font-black text-center mb-1">Paiement Sécurisé</h2>
                    <p className="text-green-100 text-center text-sm font-medium opacity-80">Commande #{orderNumber}</p>
                </div>

                {/* Content */}
                <div className="p-8 space-y-6">
                    {/* Amount Card */}
                    <div className="bg-slate-50 rounded-2xl p-6 text-center border border-slate-100 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-2 opacity-5">
                            <ShieldCheck size={100} />
                        </div>
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-1">Montant à payer</p>
                        <p className="text-4xl font-black text-slate-900">
                            {amount.toFixed(0)} <span className="text-2xl text-emerald-600 ml-1">{settings.currency || 'DZD'}</span>
                        </p>
                    </div>

                    <AnimatePresence mode="wait">
                        {paymentStatus === 'pending' && (
                            <motion.div
                                key="pending"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="space-y-6"
                            >
                                <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-6">
                                    <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                                        <ShieldCheck className="text-emerald-600" size={20} />
                                        Instructions de paiement
                                    </h3>

                                    <div className="space-y-3">
                                        {[
                                            'Cliquez sur le bouton "Procéder au paiement" ci-dessous',
                                            'Entrez vos informations de carte Edahabia/CIB',
                                            'Confirmez le paiement avec votre code de sécurité',
                                            'Vous recevrez une confirmation immédiate'
                                        ].map((step, i) => (
                                            <div key={i} className="flex items-start gap-3">
                                                <div className="w-6 h-6 bg-emerald-600 text-white rounded-full flex items-center justify-center flex-shrink-0 font-bold text-[10px]">
                                                    {i + 1}
                                                </div>
                                                <p className="text-sm text-slate-600 font-medium">{step}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <Button
                                        onClick={initiatePayment}
                                        className="w-full h-16 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-lg shadow-xl shadow-emerald-600/20 flex items-center justify-center gap-3 group transition-all"
                                    >
                                        Procéder au paiement
                                        <ExternalLink size={20} className="group-hover:translate-x-1 transition-transform" />
                                    </Button>

                                    <Button
                                        onClick={onCancel}
                                        variant="outline"
                                        className="w-full h-14 rounded-2xl border-2 border-slate-100 hover:border-slate-200 text-slate-600 font-bold text-base"
                                    >
                                        Annuler la commande
                                    </Button>
                                </div>
                            </motion.div>
                        )}

                        {paymentStatus === 'card_input' && (
                            <motion.form
                                key="card_input"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                onSubmit={processPayment}
                                className="space-y-5"
                            >
                                <div className="space-y-4">
                                    {/* Card Holder */}
                                    <div className="space-y-2">
                                        <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Nom du titulaire</label>
                                        <div className="relative">
                                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                            <input
                                                type="text"
                                                required
                                                value={cardDetails.holderName}
                                                onChange={(e) => setCardDetails(prev => ({ ...prev, holderName: e.target.value }))}
                                                className="w-full h-14 pl-14 pr-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-emerald-500 focus:outline-none font-bold text-slate-900 transition-all placeholder:text-slate-400 placeholder:font-normal"
                                                placeholder="NOM COMPLET"
                                            />
                                        </div>
                                    </div>

                                    {/* Card Number */}
                                    <div className="space-y-2">
                                        <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Numéro de carte</label>
                                        <div className="relative">
                                            <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                            <input
                                                type="text"
                                                required
                                                value={cardDetails.number}
                                                onChange={handleCardNumberChange}
                                                className="w-full h-14 pl-14 pr-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-emerald-500 focus:outline-none font-bold text-slate-900 tracking-wider transition-all placeholder:text-slate-400 placeholder:font-normal"
                                                placeholder="0000 0000 0000 0000"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        {/* Expiry */}
                                        <div className="space-y-2">
                                            <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Expiration</label>
                                            <div className="relative">
                                                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                                <input
                                                    type="text"
                                                    required
                                                    value={cardDetails.expiry}
                                                    onChange={handleExpiryChange}
                                                    className="w-full h-14 pl-14 pr-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-emerald-500 focus:outline-none font-bold text-slate-900 transition-all placeholder:text-slate-400 placeholder:font-normal"
                                                    placeholder="MM/YY"
                                                />
                                            </div>
                                        </div>

                                        {/* CVV */}
                                        <div className="space-y-2">
                                            <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">CVV</label>
                                            <div className="relative">
                                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                                <input
                                                    type="password"
                                                    required
                                                    value={cardDetails.cvv}
                                                    onChange={handleCVVChange}
                                                    className="w-full h-14 pl-14 pr-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-emerald-500 focus:outline-none font-bold text-slate-900 transition-all placeholder:text-slate-400 placeholder:font-normal"
                                                    placeholder="123"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {errorMessage && (
                                    <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 animate-in fade-in slide-in-from-top-2 duration-300">
                                        <AlertCircle size={20} className="flex-shrink-0" />
                                        <p className="text-sm font-bold">{errorMessage}</p>
                                    </div>
                                )}

                                <Button
                                    type="submit"
                                    disabled={isProcessing}
                                    className="w-full h-16 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-lg shadow-xl shadow-emerald-600/20 flex items-center justify-center gap-3 relative overflow-hidden"
                                >
                                    {isProcessing ? (
                                        <Loader2 className="animate-spin" size={24} />
                                    ) : (
                                        <>
                                            Confirmer le paiement
                                            <ShieldCheck size={20} />
                                        </>
                                    )}
                                </Button>
                            </motion.form>
                        )}

                        {paymentStatus === 'processing' && (
                            <motion.div
                                key="processing"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="py-12 flex flex-col items-center justify-center text-center space-y-6"
                            >
                                <div className="relative">
                                    <div className="w-24 h-24 border-4 border-emerald-100 rounded-full" />
                                    <div className="w-24 h-24 border-4 border-t-emerald-600 rounded-full animate-spin absolute inset-0" />
                                    <div className="absolute inset-0 flex items-center justify-center text-emerald-600">
                                        <Lock size={32} />
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-slate-900">Traitement sécurisé...</h3>
                                    <p className="text-slate-500 font-medium mt-1">Veuillez ne pas fermer cette fenêtre</p>
                                </div>
                            </motion.div>
                        )}

                        {paymentStatus === 'success' && (
                            <motion.div
                                key="success"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="py-8 flex flex-col items-center justify-center text-center space-y-6"
                            >
                                <div className="w-24 h-24 bg-emerald-500 text-white rounded-[32px] flex items-center justify-center shadow-2xl shadow-emerald-500/30 rotate-12">
                                    <ShieldCheck size={48} />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-black text-slate-900">Paiement Réussi !</h3>
                                    <p className="text-slate-500 font-medium mt-2">Votre commande est maintenant validée.</p>
                                </div>
                                <p className="text-xs text-emerald-600 font-black uppercase tracking-widest animate-pulse">
                                    Redirection en cours...
                                </p>
                            </motion.div>
                        )}

                        {paymentStatus === 'failed' && (
                            <motion.div
                                key="failed"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="py-8 flex flex-col items-center justify-center text-center space-y-6"
                            >
                                <div className="w-24 h-24 bg-red-100 text-red-600 rounded-[32px] flex items-center justify-center rotate-12">
                                    <AlertCircle size={48} />
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-2xl font-black text-slate-900">Échec du paiement</h3>
                                    <p className="text-red-500 font-bold">{errorMessage}</p>
                                </div>
                                <Button
                                    onClick={() => setPaymentStatus('card_input')}
                                    className="w-full h-14 rounded-2xl bg-slate-900 text-white font-black"
                                >
                                    Réessayer
                                </Button>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Trust Badges */}
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-50">
                        <div className="flex items-center gap-2 text-[10px] text-slate-400 font-black uppercase tracking-wider">
                            <Lock size={14} className="text-emerald-500" />
                            SSL 256-BIT ENCRYPTED
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400 font-black uppercase tracking-wider justify-end">
                            <ShieldCheck size={14} className="text-emerald-500" />
                            PCI DSS COMPLIANT
                        </div>
                    </div>

                    {/* Help Text */}
                    <p className="text-center text-[10px] text-slate-400 font-bold">
                        Besoin d'aide ? Contactez le support : {settings.supportPhone || customerPhone || settings.storePhone || 'support'}
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

