import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { AuthLayout } from '../components/ui/AuthLayout'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import { useTranslation } from 'react-i18next'
import { useToast } from '../context/ToastContext'
import LanguageSwitcher from '../components/LanguageSwitcher'

export default function SignIn() {
    const navigate = useNavigate()
    const location = useLocation()
    const { t } = useTranslation()
    const { toast } = useToast()
    const [loading, setLoading] = useState(false)
    const [identifier, setIdentifier] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [infoMessage, setInfoMessage] = useState('')

    useEffect(() => {
        if (location.state?.message) {
            const msg = t(location.state.message)
            if (location.state.type === 'info') {
                setInfoMessage(msg)
            } else {
                setError(msg)
            }
            window.history.replaceState({}, document.title)
        }
    }, [location.state, t])


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        try {
            let emailToUse = identifier
            if (!identifier.includes('@')) {
                const { data: pData, error: profileError } = await supabase
                    .from('profiles')
                    .select('email_mapping')
                    .eq('username', identifier)
                    .single()

                if (profileError || !pData?.email_mapping) throw new Error('Invalid credentials')
                emailToUse = pData.email_mapping
            }

            const { data, error } = await supabase.auth.signInWithPassword({
                email: emailToUse,
                password
            })

            if (error) throw error

            if (data?.user && data?.session === null) {
                navigate('/mfa-verify')
            } else {
                toast(`Welcome back, ${data.user?.user_metadata?.username || identifier}!`, 'success');
                navigate('/')
            }
        } catch (error) {
            console.error(error)
            const errorMessage = (error as Error).message
            let displayError = errorMessage

            if (errorMessage.includes('Invalid login credentials')) {
                displayError = t('invalid_credentials') || 'Invalid email or password.'
            } else if (errorMessage.includes('Email not confirmed')) {
                displayError = 'Please verify your email before signing in.'
            } else if (errorMessage.includes('Invalid credentials')) {
                displayError = 'User not found.'
            }

            setError(displayError);
            toast(displayError, 'error');
        } finally {
            setLoading(false)
        }
    }

    return (
        <AuthLayout title={t('signin_title')} subtitle={t('signin_subtitle')}>
            <div className="flex justify-center mb-8">
                <LanguageSwitcher />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                {infoMessage && (
                    <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-2xl text-blue-500 text-sm font-medium animate-slide-up">
                        {infoMessage}
                    </div>
                )}
                {error && (
                    <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-sm font-medium animate-slide-up">
                        {error}
                    </div>
                )}

                <div className="space-y-4">
                    <Input
                        label={t('email_or_username_label') || "Email or Username"}
                        type="text"
                        placeholder="name@company.com or username"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        required
                        className="bg-white/50 border-white/20 focus:bg-white"
                    />

                    <div className="space-y-1">
                        <Input
                            label={t('password_label')}
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="bg-white/50 border-white/20 focus:bg-white"
                        />
                        <div className="text-right">
                            <Link
                                to="/forgot-password"
                                className="text-xs text-[#6d7175] hover:text-primary transition-colors font-medium"
                            >
                                {t('forgot_password')}?
                            </Link>
                        </div>
                    </div>
                </div>

                <Button
                    type="submit"
                    fullWidth
                    isLoading={loading}
                    className="py-4 text-base font-bold shadow-lg shadow-primary/20 rounded-2xl"
                >
                    {t('signin_btn')}
                </Button>

                <div className="mt-8 text-center text-sm text-[#6d7175] font-medium">
                    {t('no_account')}{' '}
                    <Link to="/signup" className="text-primary hover:text-primary-dark transition-colors font-bold underline underline-offset-4 decoration-primary/30">
                        {t('signup_link')}
                    </Link>
                </div>
            </form>
        </AuthLayout>
    )
}
