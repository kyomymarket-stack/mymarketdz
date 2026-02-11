# Store Customization Feature

## Overview
A comprehensive customization system that allows store owners to personalize their store's text, buttons, and messages without touching code.

## Features Added

### 1. **Customization Settings Tab**
- New dedicated "Customization" tab in Settings (positioned after Theme)
- Icon: Type (text/typography icon)
- Organized into logical sections with visual icons

### 2. **Button Text Customization**
Customize the text on key action buttons:
- **Add to Cart Button**: Appears on product cards
  - Default: "Add to Cart"
  - Examples: "Buy Now", "Add to Bag", "Acheter"
  
- **Order Now Button**: Appears on checkout and quick order
  - Default: "Order Now"
  - Examples: "Checkout", "Commander", "Complete Order"

### 3. **Store Messages**
Customize customer-facing messages:
- **Welcome Message**: Shown on shop homepage hero section
  - Default: "Browse our collection of premium products. Order online without an account."
  
- **Success Message**: Shown after successful order placement
  - Default: "Thank you for your purchase."

### 4. **Live Preview**
Real-time preview of customizations showing:
- Button text changes
- Welcome message display
- Visual representation with store's primary color

## Technical Implementation

### Files Modified

#### 1. `src/context/StoreContext.tsx`
Added new fields to `StoreSettings`:
```typescript
// Custom Button Text
addToCartText?: string;
orderNowText?: string;

// Custom Messages
welcomeMessage?: string;
successMessage?: string;
```

Default values set in `DEFAULT_SETTINGS`.

#### 2. `src/pages/Settings.tsx`
- Added 'customization' to `SettingsTab` type
- Imported `Type` icon from lucide-react
- Added customization tab to tabs array
- Created `renderCustomizationSettings()` function with:
  - Button Text section
  - Store Messages section
  - Live Preview section
- Added case in `renderContent()` switch

#### 3. `src/pages/Shop.tsx`
Applied customizations:
- Product card buttons use `settings.addToCartText`
- Order Now buttons use `settings.orderNowText`
- Hero section uses `settings.welcomeMessage`
- Success screen uses `settings.successMessage`
- All with fallback to default text

## Usage Instructions

### For Store Owners:
1. Navigate to **Settings** → **Customization** tab
2. Customize button text:
   - Enter preferred text for "Add to Cart" button
   - Enter preferred text for "Order Now" button
3. Customize messages:
   - Write a custom welcome message for your homepage
   - Write a custom success message for order confirmation
4. Preview changes in the Live Preview section
5. Click **Save Settings** at the bottom
6. Changes apply immediately to your store

### Use Cases:
- **Multilingual stores**: Use French, Arabic, or other languages
- **Brand voice**: Match your brand's tone ("Grab Yours", "Shop Now", etc.)
- **Seasonal campaigns**: Update messages for holidays or promotions
- **A/B testing**: Test different call-to-action text

## Benefits

1. **No Code Required**: Store owners can customize without developer help
2. **Instant Updates**: Changes apply immediately after saving
3. **Consistent Branding**: Maintain brand voice across all touchpoints
4. **Multilingual Support**: Easy to switch languages or mix languages
5. **Live Preview**: See changes before saving
6. **Fallback Safety**: Always falls back to defaults if fields are empty

## Future Enhancements (Potential)

- Email template customization
- Product page text customization
- Checkout step labels
- Error message customization
- Footer text customization
- Social media links text
- Translation management system
