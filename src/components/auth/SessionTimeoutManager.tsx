import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useSessionManagement } from '../../hooks/useSessionManagement'
import { SessionWarningModal } from './SessionWarningModal'

export const SessionTimeoutManager = () => {
    const { session, signOut } = useAuth()
    const navigate = useNavigate()

    const handleLogout = async (autoSignOut = true) => {
        // Only call signOut if there is an active session AND we are supposed to
        if (autoSignOut && session) {
            await signOut()
        }

        // Always navigate to sign in, but with different messages depending on logout type
        navigate('/signin', {
            state: {
                message: autoSignOut ? 'auth.session.expired.message' : null,
                type: 'info'
            },
            replace: true
        })
    }

    const { showWarning, staySignedIn, logout } = useSessionManagement(session, handleLogout)

    if (!session) return null

    return (
        <SessionWarningModal
            isOpen={showWarning}
            onStaySignedIn={staySignedIn}
            onLogout={logout}
        />
    )
}
