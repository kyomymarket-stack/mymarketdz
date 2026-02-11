import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { AuthLayout } from '../components/ui/AuthLayout'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'

export default function ResetPassword() {
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [error, setError] = useState('')

    useEffect(() => {
        // Check if we have a hash in the URL (Supabase implicit grant)
        const hash = window.location.hash
        if (!hash) {
            // If no hash, user might have arrived here incorrectly
            // In a real app, you might want to redirect or show a different message
        }
    }, [])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (password !== confirmPassword) {
            setError('Passwords do not match')
            return
        }

        setLoading(true)
        setError('')

        try {
            const { error } = await supabase.auth.updateUser({ password })

            if (error) throw error

            alert('Password updated successfully!')
            navigate('/signin')
        } catch (error) {
            setError((error as Error).message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <AuthLayout title="Set New Password" subtitle="Create a new secure password">
            <form onSubmit={handleSubmit}>
                {error && <div className="error-banner">{error}</div>}

                <Input
                    label="New Password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <Input
                    label="Confirm New Password"
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                />

                <Button type="submit" fullWidth isLoading={loading}>
                    Update Password
                </Button>
            </form>
        </AuthLayout>
    )
}
