import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { AuthLayout } from '../components/ui/AuthLayout'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'

export default function ForgotPassword() {
    const [loading, setLoading] = useState(false)
    const [email, setEmail] = useState('')
    const [message, setMessage] = useState({ type: '', text: '' })

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setMessage({ type: '', text: '' })

        try {
            const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}/reset-password`,
            })

            if (error) throw error

            setMessage({
                type: 'success',
                text: 'Password reset link sent! Check your email.'
            })
        } catch (error) {
            setMessage({ type: 'error', text: (error as Error).message })
        } finally {
            setLoading(false)
        }
    }

    return (
        <AuthLayout title="Reset Password" subtitle="Enter your email to receive a reset link">
            <form onSubmit={handleSubmit}>
                {message.text && (
                    <div className={`error-banner ${message.type === 'success' ? 'success' : ''}`}>
                        {message.text}
                    </div>
                )}

                <Input
                    label="Email"
                    type="email"
                    placeholder="john@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />

                <Button type="submit" fullWidth isLoading={loading}>
                    Send Reset Link
                </Button>

                <div className="auth-footer">
                    Remembered your password? <Link to="/signin">Sign In</Link>
                </div>
            </form>
        </AuthLayout>
    )
}
