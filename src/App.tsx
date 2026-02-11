import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { StoreProvider } from './context/StoreContext'
import { CartProvider } from './context/CartContext'
import { ToastProvider } from './context/ToastContext'
import { ColumnCustomizationProvider } from './context/ColumnCustomizationContext'
import SignUp from './pages/SignUp'
import SignIn from './pages/SignIn'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Dashboard from './pages/Dashboard'
import Customers from './pages/Customers'
import Blacklist from './pages/Blacklist'
import Orders from './pages/Orders'
import Settings from './pages/Settings'
import Products from './pages/Products'
import StockManager from './pages/StockManager'
import Shop from './pages/Shop'
import Kanban from './pages/Kanban'
import Analytics from './pages/Analytics'
import MFAVerify from './pages/MFAVerify'
import OrderDetails from './pages/OrderDetails'
import ProductDetails from './pages/ProductDetails'
import CustomerDetails from './pages/CustomerDetails'
import Costs from './pages/Costs'
import PublicProduct from './pages/PublicProduct'
import LandingPage from './pages/LandingPage'
import LandingPages from './pages/LandingPages'
import LandingPageCustomizer from './pages/LandingPageCustomizer'
import Themes from './pages/Themes'
import OnlineStorePlaceholder from './pages/OnlineStorePlaceholder'
import OnlineStoreLogo from './pages/OnlineStoreLogo'
import OnlineStoreHome from './pages/OnlineStoreHome'
import OnlineStoreContact from './pages/OnlineStoreContact'
import DeliveryCompanies from './pages/DeliveryCompanies'
import AbandonedOrders from './pages/AbandonedOrders'
import ShippingRates from './pages/ShippingRates'
import OnlineStoreFaqs from './pages/OnlineStoreFaqs'
import OnlineStoreCheckoutSettings from './pages/OnlineStoreCheckoutSettings'
import OnlineStoreAbout from './pages/OnlineStoreAbout'
import OnlineStorePreferences from './pages/OnlineStorePreferences'
import Apps from './pages/Apps'
import GoogleSheets from './pages/GoogleSheets'
import AIVisionBatch from './pages/AIVisionBatch'
import WhatsAppRecovery from './pages/WhatsAppRecovery'
import Tracking from './pages/Tracking'
import OnlineStoreTracking from './pages/OnlineStoreTracking'
import AIPhotoStudio from './pages/AIPhotoStudio'
import AILandingBuilder from './pages/AILandingBuilder'

import { SessionTimeoutManager } from './components/auth/SessionTimeoutManager'
import { AppLayout } from './components/layout/AppLayout'
import { PixelTracker } from './components/marketing/PixelTracker'
import { InternalTracker } from './components/analytics/InternalTracker'
import { CartDrawer } from './components/cart/CartDrawer'
import './index.css'

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { session, loading } = useAuth()

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Loading...</div>

  if (!session) {
    return <Navigate to="/signin" replace />
  }

  return <>{children}</>
}

const PageWrapper = ({ children }: { children: React.ReactNode }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    className="w-full h-full"
  >
    {children}
  </motion.div>
)

function AppContent() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/signup" element={<PageWrapper><SignUp /></PageWrapper>} />
        <Route path="/signin" element={<PageWrapper><SignIn /></PageWrapper>} />
        <Route path="/mfa-verify" element={<PageWrapper><MFAVerify /></PageWrapper>} />
        <Route path="/forgot-password" element={<PageWrapper><ForgotPassword /></PageWrapper>} />
        <Route path="/reset-password" element={<PageWrapper><ResetPassword /></PageWrapper>} />
        <Route path="/shop" element={<PageWrapper><Shop /></PageWrapper>} />

        {/* Protected Routes wrapped in AppLayout */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              {/* Note: Title prop can be dynamic based on route if needed, for now using "Dashboard" as default or handling in TopBar */}
              <AppLayout title="Dashboard">
                <PageWrapper><Dashboard /></PageWrapper>
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/customers"
          element={
            <ProtectedRoute>
              <AppLayout title="Customers">
                <PageWrapper><Customers /></PageWrapper>
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/blacklist"
          element={
            <ProtectedRoute>
              <AppLayout title="Blacklist">
                <PageWrapper><Blacklist /></PageWrapper>
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/customers/:id"
          element={
            <ProtectedRoute>
              <AppLayout title="Customer Details">
                <PageWrapper><CustomerDetails /></PageWrapper>
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/products"
          element={
            <ProtectedRoute>
              <AppLayout title="Products">
                <PageWrapper><Products /></PageWrapper>
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/stock-manager"
          element={
            <ProtectedRoute>
              <AppLayout title="Stock Manager">
                <PageWrapper><StockManager /></PageWrapper>
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/landing-pages"
          element={
            <ProtectedRoute>
              <AppLayout title="Landing Pages">
                <PageWrapper><LandingPages /></PageWrapper>
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/landing-pages/:id/customize"
          element={
            <ProtectedRoute>
              <PageWrapper><LandingPageCustomizer /></PageWrapper>
            </ProtectedRoute>
          }
        />
        <Route
          path="/ai-landing-builder"
          element={
            <ProtectedRoute>
              <AILandingBuilder />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ai-photo-studio"
          element={
            <ProtectedRoute>
              <AIPhotoStudio />
            </ProtectedRoute>
          }
        />
        <Route
          path="/whatsapp-recovery"
          element={
            <ProtectedRoute>
              <AppLayout title="WhatsApp Recovery">
                <PageWrapper><WhatsAppRecovery /></PageWrapper>
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <AppLayout title="Orders">
                <PageWrapper><Orders /></PageWrapper>
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/abandoned-orders"
          element={
            <ProtectedRoute>
              <AppLayout title="Abandoned Orders">
                <PageWrapper><AbandonedOrders /></PageWrapper>
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/delivery-companies"
          element={
            <ProtectedRoute>
              <AppLayout title="Delivery Companies">
                <PageWrapper><DeliveryCompanies /></PageWrapper>
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/analytics"
          element={
            <ProtectedRoute>
              <AppLayout title="Analytics">
                <PageWrapper><Analytics /></PageWrapper>
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/apps"
          element={
            <ProtectedRoute>
              <AppLayout title="Apps">
                <PageWrapper><Apps /></PageWrapper>
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/google-sheets"
          element={
            <ProtectedRoute>
              <AppLayout title="Google Sheets">
                <PageWrapper><GoogleSheets /></PageWrapper>
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/kanban"
          element={
            <ProtectedRoute>
              <AppLayout title="Kanban">
                <PageWrapper><Kanban /></PageWrapper>
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <AppLayout title="Settings">
                <PageWrapper><Settings /></PageWrapper>
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/themes"
          element={
            <ProtectedRoute>
              <AppLayout title="Themes">
                <PageWrapper><Themes /></PageWrapper>
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/online-store/logo"
          element={
            <ProtectedRoute>
              <AppLayout title="Logo">
                <PageWrapper><OnlineStoreLogo /></PageWrapper>
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/online-store/home"
          element={
            <ProtectedRoute>
              <AppLayout title="Home Page">
                <PageWrapper><OnlineStoreHome /></PageWrapper>
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/online-store/*"
          element={
            <ProtectedRoute>
              <AppLayout title="Online Store">
                <Routes>
                  <Route path="logo" element={<OnlineStoreLogo />} />
                  <Route path="home" element={<OnlineStoreHome />} />
                  <Route path="contact" element={<OnlineStoreContact />} />
                  <Route path="faqs" element={<OnlineStoreFaqs />} />
                  <Route path="about" element={<OnlineStoreAbout />} />
                  <Route path="checkout-settings" element={<OnlineStoreCheckoutSettings />} />
                  <Route path="tracking" element={<OnlineStoreTracking />} />
                  <Route path="preferences" element={<OnlineStorePreferences />} />
                  <Route path="*" element={<OnlineStorePlaceholder />} />
                </Routes>
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/shipping-rates"
          element={
            <ProtectedRoute>
              <AppLayout title="Wilayas de livraison">
                <PageWrapper><ShippingRates /></PageWrapper>
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/ai-vision"
          element={
            <ProtectedRoute>
              <AppLayout title="AI Vision Mastermind">
                <PageWrapper><AIVisionBatch /></PageWrapper>
              </AppLayout>
            </ProtectedRoute>
          }
        />
        < Route
          path="/costs"
          element={
            < ProtectedRoute >
              <AppLayout title="Costs">
                <PageWrapper><Costs /></PageWrapper>
              </AppLayout>
            </ProtectedRoute >
          }
        />
        < Route
          path="/orders/:id"
          element={
            <ProtectedRoute>
              {/* Dynamic title would be better, but "Order Details" is fine for now */}
              <AppLayout title="Order Details">
                <PageWrapper><OrderDetails /></PageWrapper>
              </AppLayout>
            </ProtectedRoute >
          }
        />
        < Route
          path="/products/:id"
          element={
            < ProtectedRoute >
              <AppLayout title="Product Details">
                <PageWrapper><ProductDetails /></PageWrapper>
              </AppLayout>
            </ProtectedRoute >
          }
        />
        < Route path="/product/:id" element={< PageWrapper > <PublicProduct /></PageWrapper >} />
        < Route path="/landing/:id" element={< PageWrapper > <LandingPage /></PageWrapper >} />
        < Route path="/track" element={< PageWrapper > <Tracking /></PageWrapper >} />
      </Routes >
    </AnimatePresence >
  )
}

export default function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <ThemeProvider>
          <StoreProvider>
            <CartProvider>
              <ToastProvider>
                <ColumnCustomizationProvider>
                  <SessionTimeoutManager />
                  <PixelTracker />
                  <InternalTracker />
                  <CartDrawer />
                  <AppContent />
                </ColumnCustomizationProvider>
              </ToastProvider>
            </CartProvider>
          </StoreProvider>
        </ThemeProvider>
      </AuthProvider>
    </HashRouter>
  )
}
