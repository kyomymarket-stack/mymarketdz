import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { AuthLayout } from '../components/ui/AuthLayout'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import { useTranslation } from 'react-i18next'

export default function MFAVerify() {
    const navigate = useNavigate()
    const { t } = useTranslation()
    const [loading, setLoading] = useState(false)
    const [code, setCode] = useState('')
    const [error, setError] = useState('')
    const [isRecovery, setIsRecovery] = useState(false)
    const [userId, setUserId] = useState<string | null>(null)

    useEffect(() => {
        supabase.auth.getUser().then(({ data }) => {
            if (data.user) setUserId(data.user.id);
        });
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        try {
            if (isRecovery) {
                // Verify recovery code
                /* 
                 * NOTE: In a production App with high security requirements, 
                 * recovery code verification should happen on the server (Edge Function)
                 * to prevent client-side bruteforcing or reading of hashed codes if not properly RLS protected.
                 * For this implementation, we use RLS policies which allow the user to read their own 'recovery_codes'.
                 */
                if (!userId) throw new Error('User session not found');

                const { data: profile, error: profileError } = await supabase
                    .from('profiles')
                    .select('recovery_codes')
                    .eq('id', userId)
                    .single();

                if (profileError || !profile) throw new Error('Failed to retrieve account details');

                const validCodes = profile.recovery_codes || [];
                const normalizedCode = code.trim().toUpperCase();

                if (validCodes.includes(normalizedCode)) {
                    // Valid code! Consuming it...
                    const remainingCodes = validCodes.filter((c: string) => c !== normalizedCode);

                    const { error: updateError } = await supabase
                        .from('profiles')
                        .update({ recovery_codes: remainingCodes })
                        .eq('id', userId);

                    if (updateError) throw updateError;

                    // Proceed
                    navigate('/');
                } else {
                    throw new Error('Invalid recovery code');
                }

            } else {
                // Standard TOTP
                const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors()
                if (factorsError) throw factorsError

                const totpFactor = factors.totp[0]
                if (!totpFactor) throw new Error('No MFA factor found')

                const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: totpFactor.id })
                if (challengeError) throw challengeError

                const { error: verifyError } = await supabase.auth.mfa.verify({
                    factorId: totpFactor.id,
                    challengeId: challenge.id,
                    code
                })

                if (verifyError) throw verifyError

                navigate('/');
            }
        } catch (err) {
            setError((err as Error).message || 'Verification failed')
        } finally {
            setLoading(false)
        }
    }

    return (
        <AuthLayout
            title={isRecovery ? t('recovery_codes_title') : (t('mfa_verify_title') || "MFA Verification")}
            subtitle={isRecovery ? t('recovery_codes_desc') : (t('mfa_verify_subtitle') || "Enter the 6-digit code from your authenticator app")}
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {error && (
                    <div className="p-4 mb-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-sm font-medium animate-fadeIn">
                        {error}
                    </div>
                )}

                <Input
                    label={isRecovery ? "Recovery Code" : "Verification Code"}
                    type="text"
                    placeholder={isRecovery ? "XXXX-XXXX" : "000000"}
                    maxLength={isRecovery ? 9 : 6}
                    value={code}
                    onChange={(e) => setCode(isRecovery ? e.target.value.toUpperCase() : e.target.value.replace(/\D/g, ''))}
                    required
                    className={`text-center tracking-[1em] ${isRecovery ? 'font-mono tracking-widest' : ''}`}
                />

                <Button type="submit" fullWidth isLoading={loading} className="py-4 text-lg">
                    {isRecovery ? "Unlock Account" : "Verify Code"}
                </Button>

                <div className="flex flex-col gap-2 text-center mt-4">
                    <button
                        type="button"
                        onClick={() => {
                            setIsRecovery(!isRecovery);
                            setCode('');
                            setError('');
                        }}
                        className="text-sm text-primary hover:text-primary/80 transition-colors font-medium"
                    >
                        {isRecovery ? "Use Authenticator App" : "I lost my Authenticator"}
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate('/signin')}
                        className="text-xs text-text-muted hover:text-text-muted/80 transition-colors"
                    >
                        Back to Sign In
                    </button>
                </div>
            </form>
        </AuthLayout>
    )
}
