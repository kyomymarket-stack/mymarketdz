import { createContext, useContext, useEffect, useState } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

type Profile = {
    id: string
    username: string
    full_name?: string
    avatar_url?: string
    email_mapping: string
    preferred_language: string
    mfa_enabled: boolean
    updated_at: string
    recovery_codes?: string[]
}

type AuthContextType = {
    session: Session | null
    user: User | null
    profile: Profile | null
    loading: boolean
    signOut: () => Promise<void>
    updateProfile: (updates: Partial<Profile>) => Promise<void>
    refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
    session: null,
    user: null,
    profile: null,
    loading: true,
    signOut: async () => { },
    updateProfile: async () => { },
    refreshProfile: async () => { }
})

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [session, setSession] = useState<Session | null>(null)
    const [user, setUser] = useState<User | null>(null)
    const [profile, setProfile] = useState<Profile | null>(null)
    const [loading, setLoading] = useState(true)

    const fetchProfile = async (userId: string) => {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .maybeSingle()

        if (error) {
            console.error('Error fetching profile:', error)
            return
        }

        setProfile(data)
        if (data?.preferred_language) {
            import('../i18n').then(i18n => {
                i18n.default.changeLanguage(data.preferred_language)
            })
        }
    }

    const refreshProfile = async () => {
        if (user) await fetchProfile(user.id)
    }

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }: { data: { session: Session | null } }) => {
            setSession(session)
            const currentUser = session?.user ?? null
            setUser(currentUser)
            if (currentUser) fetchProfile(currentUser.id)
            setLoading(false)
        })

        const { data: { subscription } } = supabase.auth.onAuthStateChange((event: string, session: Session | null) => {
            setSession(session)
            const currentUser = session?.user ?? null
            setUser(currentUser)
            if (currentUser && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) {
                fetchProfile(currentUser.id)
            } else if (event === 'SIGNED_OUT') {
                setProfile(null)
            }
            setLoading(false)
        })

        return () => subscription.unsubscribe()
    }, [])

    const signOut = async () => {
        await supabase.auth.signOut()
    }

    const updateProfile = async (updates: Partial<Profile>) => {
        if (!user) return
        try {
            const { error } = await supabase
                .from('profiles')
                .update(updates)
                .eq('id', user.id)

            if (error) {
                console.error('Supabase update error:', error)
                throw error
            }

            setProfile((prev: Profile | null) => prev ? { ...prev, ...updates } : null)
        } catch (err) {
            console.error('Update profile failed:', err)
            throw err
        }
    }

    return (
        <AuthContext.Provider value={{ session, user, profile, loading, signOut, updateProfile, refreshProfile }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)
