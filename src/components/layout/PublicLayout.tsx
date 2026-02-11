import { Link } from 'react-router-dom';
import LanguageSwitcher from '../LanguageSwitcher';
import { ShoppingBag, Facebook, Instagram, Twitter, Linkedin, Youtube, Music2, Ghost, Image as ImageIcon, MessageCircle, Truck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { SupportChat } from '../support/SupportChat';

interface PublicLayoutProps {
    children: React.ReactNode;
    cartCount?: number;
    onCartClick?: () => void;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children, cartCount = 0, onCartClick }) => {
    const { settings } = useStore();

    const socialLinks = [
        { id: 'facebook', icon: Facebook, url: settings.contactFacebook, color: 'hover:text-blue-500' },
        { id: 'instagram', icon: Instagram, url: settings.contactInstagram, color: 'hover:text-pink-500' },
        { id: 'twitter', icon: Twitter, url: settings.contactTwitter, color: 'hover:text-sky-400' },
        { id: 'linkedin', icon: Linkedin, url: settings.contactLinkedin, color: 'hover:text-blue-700' },
        { id: 'youtube', icon: Youtube, url: settings.contactYoutube, color: 'hover:text-red-600' },
        { id: 'tiktok', icon: Music2, url: settings.contactTiktok, color: 'hover:text-white' },
        { id: 'snapchat', icon: Ghost, url: settings.contactSnapchat, color: 'hover:text-yellow-400' },
        { id: 'pinterest', icon: ImageIcon, url: settings.contactPinterest, color: 'hover:text-red-700' },
        { id: 'whatsapp', icon: MessageCircle, url: settings.contactWhatsapp ? `https://wa.me/${settings.contactWhatsapp.replace(/\+/g, '')}` : '', color: 'hover:text-green-500' },
    ].filter(link => link.url);

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-primary/30">
            {/* Minimal Header */}
            <header className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-white/5">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <Link to="/shop" className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer">
                        {settings.logoUrl ? (
                            <img src={settings.logoUrl} alt="Logo" className="h-8 w-auto rounded-md object-contain" />
                        ) : (
                            <div
                                className="w-8 h-8 rounded-lg flex items-center justify-center font-bold border-2"
                                style={{
                                    borderColor: settings.primaryColor,
                                    color: settings.primaryColor,
                                    backgroundColor: 'transparent'
                                }}
                            >
                                {settings.storeName.charAt(0).toUpperCase()}
                            </div>
                        )}
                        <span className="font-bold text-xl tracking-tight">{settings.storeName}</span>
                    </Link>

                    <div className="flex items-center gap-6">
                        <LanguageSwitcher />
                        {onCartClick && (
                            <button
                                onClick={onCartClick}
                                className="relative p-2 hover:bg-white/5 rounded-full transition-colors"
                            >
                                <ShoppingBag className="w-6 h-6 text-text-muted hover:text-white" />
                                {cartCount > 0 && (
                                    <span className="absolute top-0 right-0 w-5 h-5 bg-primary text-white text-xs font-bold rounded-full flex items-center justify-center ring-2 ring-[#0a0a0a]">
                                        {cartCount}
                                    </span>
                                )}
                            </button>
                        )}
                        {settings.trackingPageEnabled !== false && (
                            <Link
                                to="/track"
                                className="p-2 hover:bg-white/5 rounded-full transition-colors group"
                                title="Track Order"
                            >
                                <Truck className="w-6 h-6 text-text-muted group-hover:text-primary transition-colors" />
                            </Link>
                        )}
                        <Link
                            to="/signin"
                            className="text-sm font-medium text-text-muted hover:text-white transition-colors hidden md:block"
                        >
                            Owner Login
                        </Link>
                    </div>
                </div>
            </header>

            <main className="pt-24 pb-12 px-6">
                <div className="max-w-7xl mx-auto">
                    {children}
                </div>
            </main>

            <SupportChat />

            <footer className="border-t border-white/5 py-12 px-6">
                <div className="max-w-7xl mx-auto flex flex-col items-center gap-6">
                    {socialLinks.length > 0 && (
                        <div className="flex items-center gap-6">
                            {socialLinks.map(link => (
                                <a
                                    key={link.id}
                                    href={link.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`text-text-muted transition-all hover:scale-110 ${link.color}`}
                                >
                                    <link.icon size={22} />
                                </a>
                            ))}
                        </div>
                    )}
                    <div className="text-center text-text-muted text-sm">
                        <p>&copy; {new Date().getFullYear()} {settings.storeName}. All rights reserved.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
};
