import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

const getVisitorId = () => {
    let vid = localStorage.getItem('visitor_id')
    if (!vid) {
        // Fallback for older browsers if needed, but randomUUID is widely supported now
        vid = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2) + Date.now().toString(36)
        localStorage.setItem('visitor_id', vid)
    }
    return vid
}

export function InternalTracker() {
    const location = useLocation()

    useEffect(() => {
        const trackVisit = async () => {
            const visitorId = getVisitorId()
            const path = location.pathname
            const userAgent = navigator.userAgent

            try {
                // Fire and forget - don't await to avoid blocking UI
                supabase.from('site_visits').insert({
                    path,
                    visitor_id: visitorId,
                    user_agent: userAgent
                }).then(({ error }) => {
                    if (error) {
                        // Silent fail or debug log
                        console.debug('Analytics error:', error)
                    }
                })
            } catch (error) {
                // Ignore
            }
        }

        // Debounce or just track every page view? 
        // For now, track every page view.
        trackVisit()
    }, [location.pathname])

    return null
}
