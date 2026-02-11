import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Product, ProductVariant } from '../types';

export interface CartItem {
    id: string; // unique id for cart item (product id + variant id)
    product: Product;
    variant?: ProductVariant; // If null, it's the base product or a product without variants
    quantity: number;
    selectedOptions?: Record<string, string>;
}

interface CartContextType {
    cartItems: CartItem[];
    addToCart: (product: Product, quantity: number, variant?: ProductVariant | null, options?: Record<string, string>) => void;
    removeFromCart: (cartItemId: string) => void;
    updateQuantity: (cartItemId: string, quantity: number) => void;
    clearCart: () => void;
    cartTotal: number;
    cartCount: number;
    isCartOpen: boolean;
    setIsCartOpen: (isOpen: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [isCartOpen, setIsCartOpen] = useState(false);

    // Load cart from local storage on mount
    useEffect(() => {
        const savedCart = localStorage.getItem('shopping_cart');
        if (savedCart) {
            try {
                const parsedCart = JSON.parse(savedCart);
                if (Array.isArray(parsedCart)) {
                    // Validate items have necessary structure
                    const validItems = parsedCart.filter(item =>
                        item &&
                        typeof item === 'object' &&
                        item.product &&
                        typeof item.quantity === 'number'
                    );
                    setCartItems(validItems);
                }
            } catch (e) {
                console.error("Failed to parse cart", e);
                // Optionally clear invalid cart
                localStorage.removeItem('shopping_cart');
            }
        }
    }, []);

    // Save cart to local storage whenever it changes
    useEffect(() => {
        localStorage.setItem('shopping_cart', JSON.stringify(cartItems));
    }, [cartItems]);

    const addToCart = useCallback((product: Product, quantity: number, variant?: ProductVariant | null, options?: Record<string, string>) => {
        setCartItems(prev => {
            // Create a unique ID for the cart item based on product ID and variant ID (if exists)
            const variantId = variant ? variant.id : 'base';
            // We can also create a composite ID if needed, but let's assume valid product/variant IDs
            // Or generate a random ID if we want to allow duplicate same items as separate entries (uncommon)
            // Let's use product.id + variant.id
            const cartItemId = `${product.id}-${variantId}`;

            const existingItemIndex = prev.findIndex(item => item.id === cartItemId);

            if (existingItemIndex > -1) {
                // Update quantity of existing item
                const newItems = [...prev];
                newItems[existingItemIndex] = {
                    ...newItems[existingItemIndex],
                    quantity: newItems[existingItemIndex].quantity + quantity
                };
                return newItems;
            } else {
                // Add new item
                return [...prev, {
                    id: cartItemId,
                    product,
                    variant: variant || undefined, // Helper to ensure type match
                    quantity,
                    selectedOptions: options
                }];
            }
        });
        setIsCartOpen(true); // Open cart when item is added
    }, []);

    const removeFromCart = useCallback((cartItemId: string) => {
        setCartItems(prev => prev.filter(item => item.id !== cartItemId));
    }, []);

    const updateQuantity = useCallback((cartItemId: string, quantity: number) => {
        if (quantity <= 0) {
            removeFromCart(cartItemId);
            return;
        }
        setCartItems(prev => prev.map(item =>
            item.id === cartItemId ? { ...item, quantity } : item
        ));
    }, [removeFromCart]);

    const clearCart = useCallback(() => {
        setCartItems([]);
    }, []);

    const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

    const cartTotal = cartItems.reduce((acc, item) => {
        if (!item || !item.product) return acc;
        const price = item.variant ? item.variant.price : item.product.price;
        return acc + (price * item.quantity);
    }, 0);

    return (
        <CartContext.Provider value={{
            cartItems,
            addToCart,
            removeFromCart,
            updateQuantity,
            clearCart,
            cartTotal,
            cartCount,
            isCartOpen,
            setIsCartOpen
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};
