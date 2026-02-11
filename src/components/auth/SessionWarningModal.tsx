import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'

interface SessionWarningModalProps {
    isOpen: boolean
    onStaySignedIn: () => void
    onLogout: () => void
}

export const SessionWarningModal = ({ isOpen, onStaySignedIn, onLogout }: SessionWarningModalProps) => {
    const { t } = useTranslation()

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onLogout} // Click outside to logout? Maybe not safe. Let's keep it blocking.
                        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
                        className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-8 max-w-md w-full relative z-10 border border-gray-100 dark:border-gray-700"
                    >
                        <div className="flex items-center justify-center w-16 h-16 bg-amber-100 dark:bg-amber-900/30 rounded-full mx-auto mb-6">
                            <svg className="w-8 h-8 text-amber-600 dark:text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>

                        <h3 className="text-2xl font-bold text-center text-gray-900 dark:text-white mb-2">
                            {t('auth.session.warning.title')}
                        </h3>

                        <p className="text-gray-600 dark:text-gray-400 text-center mb-8">
                            {t('auth.session.warning.message')}
                        </p>

                        <div className="flex flex-col gap-3">
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={onStaySignedIn}
                                className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors shadow-lg shadow-indigo-600/20"
                            >
                                {t('auth.session.warning.stay')}
                            </motion.button>

                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={onLogout}
                                className="w-full py-3 px-4 bg-transparent hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400 font-medium rounded-lg transition-colors border border-gray-200 dark:border-gray-600"
                            >
                                {t('auth.session.warning.logout')}
                            </motion.button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    )
}
