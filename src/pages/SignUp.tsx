import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { AuthLayout } from '../components/ui/AuthLayout'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import { useTranslation } from 'react-i18next'
import { useToast } from '../context/ToastContext'
import LanguageSwitcher from '../components/LanguageSwitcher'

export default function SignUp() {
    const navigate = useNavigate()
    const { t } = useTranslation()
    const { toast } = useToast()
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        username: '',
        full_name: '',
        email: '',
        password: '',
        confirmPassword: ''
    })
    const [errors, setErrors] = useState<Record<string, string>>({})

    const validate = () => {
        const newErrors: Record<string, string> = {}

        if (!formData.username) newErrors.username = 'Username is required'
        if (formData.username.length < 3) newErrors.username = 'Username must be at least 3 characters'
        if (!formData.email) newErrors.email = 'Email is required'
        if (!/^\S+@\S+\.\S+$/.test(formData.email)) newErrors.email = 'Invalid email address'
        if (formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters'
        if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match'

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!validate()) {
            toast('Please check the form for errors', 'error');
            return
        }

        setLoading(true)
        try {
            const { error } = await supabase.auth.signUp({
                email: formData.email,
                password: formData.password,
                options: {
                    data: {
                        username: formData.username,
                        full_name: formData.full_name || formData.username,
                        email_mapping: formData.email
                    }
                }
            })

            if (error) throw error
            toast('Account created! Please check your email.', 'success');
            navigate('/signin', { state: { message: 'verification_email_sent', type: 'info' } })
        } catch (error) {
            const msg = (error as Error).message;
            setErrors({ form: msg })
            toast(msg, 'error');
        } finally {
            setLoading(false)
        }
    }

    return (
        <AuthLayout title={t('signup_title')} subtitle={t('signup_subtitle')}>
            <div className="flex justify-center mb-8">
                <LanguageSwitcher />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                {errors.form && (
                    <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-sm font-medium animate-slide-up">
                        {errors.form}
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                        label="Username"
                        type="text"
                        placeholder="johndoe"
                        value={formData.username}
                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        error={errors.username}
                        className="bg-white/50 border-white/20 focus:bg-white"
                    />
                    <Input
                        label="Full Name"
                        type="text"
                        placeholder="John Doe"
                        value={formData.full_name}
                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                        className="bg-white/50 border-white/20 focus:bg-white"
                    />
                </div>

                <Input
                    label={t('email_label')}
                    type="email"
                    placeholder="name@company.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    error={errors.email}
                    className="bg-white/50 border-white/20 focus:bg-white"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                        label={t('password_label')}
                        type="password"
                        placeholder="••••••••"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        error={errors.password}
                        className="bg-white/50 border-white/20 focus:bg-white"
                    />

                    <Input
                        label="Confirm Password"
                        type="password"
                        placeholder="••••••••"
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        error={errors.confirmPassword}
                        className="bg-white/50 border-white/20 focus:bg-white"
                    />
                </div>

                <Button
                    type="submit"
                    fullWidth
                    isLoading={loading}
                    className="py-4 text-base font-bold shadow-lg shadow-primary/20 rounded-2xl mt-4"
                >
                    {t('signup_btn')}
                </Button>

                <div className="mt-8 text-center text-sm text-[#6d7175] font-medium">
                    {t('already_have_account')}{' '}
                    <Link to="/signin" className="text-primary hover:text-primary-dark transition-colors font-bold underline underline-offset-4 decoration-primary/30">
                        {t('signin_link')}
                    </Link>
                </div>
            </form>
        </AuthLayout>
    )
}
