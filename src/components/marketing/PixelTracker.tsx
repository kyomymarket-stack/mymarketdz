
import React, { useEffect } from 'react';
import { useStore } from '../../context/StoreContext';
import { useLocation } from 'react-router-dom';

declare global {
    interface Window {
        fbq?: any;
        ttq?: any;
        snaptr?: any;
        dataLayer?: any[];
        gtag?: (...args: any[]) => void;
    }
}

export const PixelTracker: React.FC = () => {
    const { settings } = useStore();
    const location = useLocation();

    // Facebook Pixel
    useEffect(() => {
        if (!settings.facebookPixelId) return;

        const scriptId = 'facebook-pixel-script';
        if (!document.getElementById(scriptId)) {
            const script = document.createElement('script');
            script.id = scriptId;
            script.async = true;
            script.innerHTML = `
                !function(f,b,e,v,n,t,s)
                {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                n.queue=[];t=b.createElement(e);t.async=!0;
                t.src=v;s=b.getElementsByTagName(e)[0];
                s.parentNode.insertBefore(t,s)}(window, document,'script',
                'https://connect.facebook.net/en_US/fbevents.js');
                fbq('init', '${settings.facebookPixelId}');
                fbq('track', 'PageView');
            `;
            document.head.appendChild(script);
        } else {
            // If already loaded, just track PageView on route change (handled by effect dependency)
            if (window.fbq) window.fbq('track', 'PageView');
        }
    }, [settings.facebookPixelId, location.pathname]);

    // TikTok Pixel
    useEffect(() => {
        if (!settings.tiktokPixelId) return;

        const scriptId = 'tiktok-pixel-script';
        if (!document.getElementById(scriptId)) {
            const script = document.createElement('script');
            script.id = scriptId;
            script.async = true;
            script.innerHTML = `
                !function (w, d, t) {
                w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];
                ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"],
                ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};
                for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);
                ttq.instance=function(t){for(var e=ttq.methods[i],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},
                ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";
                ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=i,ttq._t=ttq._t||{},ttq._t[e]=+new Date,
                ttq._o=ttq._o||{},ttq._o[e]=n||{};var o=document.createElement("script");
                o.type="text/javascript",o.async=!0,o.src=i+"?sdkid="+e+"&lib="+t;
                var a=document.getElementsByTagName("script")[0];
                a.parentNode.insertBefore(o,a)};
                ttq.load('${settings.tiktokPixelId}');
                ttq.page();
                }(window, document, 'ttq');
            `;
            document.head.appendChild(script);
        } else {
            if (window.ttq) window.ttq.page();
        }
    }, [settings.tiktokPixelId, location.pathname]);

    // Google Analytics (GA4)
    useEffect(() => {
        if (!settings.googleAnalyticsId) return;

        const scriptId = 'ga4-script';
        if (!document.getElementById(scriptId)) {
            // Load the main script
            const script = document.createElement('script');
            script.id = scriptId;
            script.async = true;
            script.src = `https://www.googletagmanager.com/gtag/js?id=${settings.googleAnalyticsId}`;
            document.head.appendChild(script);

            // Initialize configuration
            const configScript = document.createElement('script');
            configScript.innerHTML = `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${settings.googleAnalyticsId}');
            `;
            document.head.appendChild(configScript);
        }
        // GA4 automatically tracks page views if configured, but we can manually send too if SPA needs it
        // Usually 'config' handles the initial pageview.
        // For SPA transitions, we might need:
        if (window.gtag) {
            window.gtag('event', 'page_view', {
                page_path: location.pathname
            });
        }
    }, [settings.googleAnalyticsId, location.pathname]);

    // Snapchat Pixel
    useEffect(() => {
        if (!settings.snapchatPixelId) return;

        const scriptId = 'snap-pixel-script';
        if (!document.getElementById(scriptId)) {
            const script = document.createElement('script');
            script.id = scriptId;
            script.async = true;
            script.innerHTML = `
                (function(e,t,n){if(e.snaptr)return;var a=e.snaptr=function()
                {a.handleRequest?a.handleRequest.apply(a,arguments):a.queue.push(arguments)};
                a.queue=[];var s='script';r=t.createElement(s);r.async=!0;
                r.src=n;var u=t.getElementsByTagName(s)[0];
                u.parentNode.insertBefore(r,u);})(window,document,
                'https://sc-static.net/scevent.min.js');
                snaptr('init', '${settings.snapchatPixelId}');
                snaptr('track', 'PAGE_VIEW');
            `;
            document.head.appendChild(script);
        } else {
            if (window.snaptr) window.snaptr('track', 'PAGE_VIEW');
        }
    }, [settings.snapchatPixelId, location.pathname]);

    return null; // This component renders nothing, just handles side effects
};
