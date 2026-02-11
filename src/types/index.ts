export interface Customer {
    id: string;
    full_name: string;
    email: string;
    phone?: string;
    status: 'VIP' | 'Repeat' | 'Inactive' | 'New';
    ltv: number;
    orders_count: number;
    location: string;
    wilaya?: string;
    commune?: string;
    address?: string;
    shipping_type?: 'home' | 'stop';
    notes?: string;
    last_order_at: string | null;
    is_blacklisted?: boolean;
    cancelled_orders_count?: number;
    created_at?: string;
    user_id?: string;
}

export interface ProductOption {
    name: string;
    values: string[];
}

export interface ProductVariant {
    id: string;
    title: string;
    sku: string;
    price: number;
    stock_quantity: number;
    options: Record<string, string>; // e.g., { "Size": "S", "Color": "Red" }
    image_url?: string;
}

export interface Product {
    id: string;
    title: string;
    description: string;
    sku: string;
    price: number;
    compare_at_price?: number;
    cost_per_item?: number;
    stock_quantity: number;
    status: 'Active' | 'Draft' | 'Archived';
    category: string;
    vendor: string;
    image_url: string;
    description_images?: string[];
    tags?: string[];
    options?: ProductOption[];
    variants?: ProductVariant[];
    has_variants?: boolean;
    rating?: number;
    reviews?: number;
    created_at?: string;
    updated_at?: string;
    // Offer Branding
    offer_enabled?: boolean;
    offer_title?: string;
    offer_subtitle?: string;
    offer_discount?: string;
    offer_timer_hours?: number;
    offer_timer_minutes?: number;
    offer_bg_color?: string;
    offer_text_color?: string;
    offer_page_bg_color?: string;
    offer_btn_bg_color?: string;
    offer_btn_text_color?: string;
    offer_show_gallery?: boolean;
    offer_show_ai_insights?: boolean;
    offer_show_benefits?: boolean;
    offer_show_social_proof?: boolean;
    offer_success_message?: string;
    offer_checkout_title?: string;
    offer_form_subtitle?: string;
    offer_show_faq?: boolean;
    offer_faq?: { q: string; a: string }[];
    offer_show_testimonials?: boolean;
    offer_testimonials?: { name: string; text: string; rating: number; avatar?: string }[];
    offer_show_social_links?: boolean;
    offer_allow_cod?: boolean;
    offer_allow_card?: boolean;
    // Extended Customization
    offer_accent_color?: string;
    offer_typography_heading?: string;
    offer_typography_body?: string;
    offer_typography_weight?: string;
    offer_animation_enabled?: boolean;
    offer_animation_speed?: number;
    offer_shipping_time?: string;
    offer_shipping_message?: string;
    offer_show_shipping_calc?: boolean;
    offer_guarantee_money_back?: string;
    offer_guarantee_warranty?: string;
    offer_guarantee_return?: string;
    offer_trust_badges?: string[];
    offer_conversion_boosters?: string[];
    offer_section_order?: string[];
    // Legacy support
    sizes?: string[];
    colors?: string[];
    user_id?: string;
}
