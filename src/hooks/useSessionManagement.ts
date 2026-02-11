import { useEffect, useState, useCallback, useRef } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

const INACTIVITY_TIMEOUT = 30 * 60 * 1000 // 30 minutes
const WARNING_THRESHOLD = 2 * 60 * 1000 // 2 minutes
const ABSOLUTE_TIMEOUT = 24 * 60 * 60 * 1000 // 24 hours
const ACTIVITY_THROTTLE = 1000 // 1 second throttle for storage writes
const CHECK_INTERVAL = 1000 // Check every second

export const useSessionManagement = (session: Session | null, onLogout: (autoSignOut?: boolean) => void) => {
    const [showWarning, setShowWarning] = useState(false)
    const lastActivityWriteRef = useRef<number>(Date.now())

    const logout = useCallback(async () => {
        // Clear local storage
        localStorage.removeItem('session_last_active')
        await supabase.auth.signOut()
        onLogout(false)
    }, [onLogout])

    const updateActivity = useCallback(() => {
        const now = Date.now()
        // Throttle writes to local storage to avoid performance issues
        if (now - lastActivityWriteRef.current > ACTIVITY_THROTTLE) {
            localStorage.setItem('session_last_active', now.toString())
            lastActivityWriteRef.current = now
            if (showWarning) setShowWarning(false)
        }
    }, [showWarning])

    const staySignedIn = useCallback(() => {
        const now = Date.now()
        localStorage.setItem('session_last_active', now.toString())
        lastActivityWriteRef.current = now
        setShowWarning(false)
    }, [])

    useEffect(() => {
        if (!session) return

        // Initialize activity if not set
        if (!localStorage.getItem('session_last_active')) {
            localStorage.setItem('session_last_active', Date.now().toString())
        }

        const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'mousemove', 'click']
        const handleActivity = () => updateActivity()

        events.forEach(event => window.addEventListener(event, handleActivity))

        const checkSession = () => {
            const now = Date.now()

            // 1. Absolute Timeout Check (based on session creation/login)
            const lastSignIn = session.user?.last_sign_in_at
                ? new Date(session.user.last_sign_in_at).getTime()
                : 0

            if (lastSignIn && (now - lastSignIn >= ABSOLUTE_TIMEOUT)) {
                logout()
                return
            }

            // 2. Inactivity Check (Cross-tab)
            const lastActiveStr = localStorage.getItem('session_last_active')
            const lastActive = lastActiveStr ? parseInt(lastActiveStr, 10) : now
            const inactiveTime = now - lastActive

            if (inactiveTime >= INACTIVITY_TIMEOUT) {
                logout()
                return
            }

            // 3. Warning Check
            if (inactiveTime >= (INACTIVITY_TIMEOUT - WARNING_THRESHOLD)) {
                if (!showWarning) setShowWarning(true)
            } else {
                if (showWarning) setShowWarning(false)
            }
        }

        const intervalId = setInterval(checkSession, CHECK_INTERVAL)

        // Sync logout across tabs
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
            if (event === 'SIGNED_OUT') {
                onLogout(false)
            }
        })

        return () => {
            events.forEach(event => window.removeEventListener(event, handleActivity))
            clearInterval(intervalId)
            subscription.unsubscribe()
        }
    }, [session, logout, updateActivity, showWarning, onLogout])

    return {
        showWarning,
        staySignedIn,
        logout
    }
}
