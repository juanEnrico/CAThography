import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Heart,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

interface CartDrawerProps {
  onOpenCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onOpenCheckout }) => {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    formatCurrency,
    currentCurrency,
    setCurrency,
    availableCurrencies,
  } = useApp();

  const [donationAmount, setDonationAmount] = useState<number>(500);
  const [selectedFund, setSelectedFund] = useState<string>('Cat Cabin Food & Litter Supply Fund');

  if (!isCartOpen) return null;

  const subtotal = cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  const shipping = subtotal > 3500 || subtotal === 0 ? 0 : 180;
  const grandTotal = subtotal + donationAmount + shipping;

  const donationPresets = [
    { amount: 250, impact: 'Daily cat food & litter for Cat Cabin rescues' },
    { amount: 500, impact: 'Core FVRCP vaccines & deworming' },
    { amount: 1500, impact: 'Spay/neuter (kapon) & post-op recovery care' },
    { amount: 3000, impact: 'Emergency veterinary treatment & surgery' },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="absolute inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#FAF7F2] shadow-2xl flex flex-col justify-between border-l border-[#E0D5CB]">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-[#E8DFD8] flex items-center justify-between bg-[#FFFDFB]">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#C45A2C]" />
              <h3 className="font-serif-brand text-lg font-bold text-[#281B15]">
                Sanctuary Bag ({cart.reduce((a, b) => a + b.quantity, 0)})
              </h3>
            </div>
            
            <div className="flex items-center gap-2">
              {/* In-drawer Currency Selector */}
              <select
                value={currentCurrency}
                onChange={(e) => setCurrency(e.target.value as any)}
                aria-label="Cart Currency"
                className="text-[11px] font-semibold bg-[#F3ECE4] hover:bg-[#EAE1D7] text-[#281B15] py-1 px-2 rounded-lg border border-[#E0D5CB] cursor-pointer focus:outline-none"
              >
                {availableCurrencies.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.code} ({c.symbol})
                  </option>
                ))}
              </select>

              <button
                onClick={() => setIsCartOpen(false)}
                className="p-1.5 text-[#7A6B62] hover:text-[#281B15] rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {cart.length === 0 ? (
              <div className="text-center py-16 space-y-3">
                <ShoppingBag className="w-10 h-10 text-[#C4B7AC] mx-auto" />
                <h4 className="font-serif-brand text-base font-bold text-[#281B15]">
                  Your merchandise bag is empty
                </h4>
                <p className="text-xs text-[#7A6B62] max-w-xs mx-auto">
                  Explore our organic apparel, ceramic mugs, and canvas totes to support our rescue cats.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 bg-[#FFFDFB] rounded-xl border border-[#E8DFD8] flex gap-3 relative group"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.merchTitle}
                      className="w-20 h-20 object-cover rounded-lg bg-[#241913] shrink-0"
                      referrerPolicy="no-referrer"
                    />

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-1">
                          <h4 className="text-xs font-serif-brand font-bold text-[#281B15] truncate">
                            {item.merchTitle}
                          </h4>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-[#9C8E84] hover:text-red-600 transition-colors p-0.5"
                            title="Remove"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-[11px] text-[#7A6B62] mt-0.5">
                          Size: {item.size} · Color: {item.color}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <div className="flex items-center gap-2 bg-[#F3ECE4] rounded px-1.5 py-0.5">
                          <button
                            onClick={() => updateCartQuantity(item.id, -1)}
                            className="text-[#5C4D43] hover:text-[#281B15]"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-bold tabular-nums px-1">{item.quantity}</span>
                          <button
                            onClick={() => updateCartQuantity(item.id, 1)}
                            className="text-[#5C4D43] hover:text-[#281B15]"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-xs font-bold text-[#281B15] tabular-nums">
                          {formatCurrency(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Direct Medical Fund Donation Box */}
                <div className="mt-6 p-4 bg-[#FFFDFB] rounded-xl border border-[#E0D5CB] space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#C45A2C]">
                      <Heart className="w-3.5 h-3.5 fill-[#C45A2C]" />
                      <span>Direct Rescue Medical Fund</span>
                    </div>
                    <span className="text-xs font-mono font-bold text-[#281B15] tabular-nums">
                      +{formatCurrency(donationAmount)}
                    </span>
                  </div>

                  <p className="text-[11px] text-[#7A6B62]">
                    100% of this donation directly pays for veterinary care for newly rescued cats.
                  </p>

                  <div className="grid grid-cols-4 gap-1.5">
                    {donationPresets.map((preset) => (
                      <button
                        key={preset.amount}
                        type="button"
                        onClick={() => setDonationAmount(preset.amount)}
                        className={`py-1.5 text-xs font-bold rounded-lg transition-all border ${
                          donationAmount === preset.amount
                            ? 'bg-[#C45A2C] text-white border-[#C45A2C]'
                            : 'bg-[#FAF7F2] text-[#4A3B32] border-[#E8DFD8] hover:bg-[#F3ECE4]'
                        }`}
                      >
                        {formatCurrency(preset.amount)}
                      </button>
                    ))}
                  </div>

                  <div className="text-[10px] text-[#5C4D43] italic bg-[#FAF7F2] p-2 rounded border border-[#E8DFD8]">
                    Impact: {donationPresets.find((p) => p.amount === donationAmount)?.impact || 'Direct veterinary surgical assistance.'}
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-[#7A6B62] uppercase tracking-wider">
                      Designate Target Fund:
                    </label>
                    <select
                      value={selectedFund}
                      onChange={(e) => setSelectedFund(e.target.value)}
                      className="w-full text-xs p-1.5 bg-[#FAF7F2] border border-[#E8DFD8] rounded text-[#281B15]"
                    >
                      <option value="Cat Cabin Food & Litter Supply Fund">Cat Cabin Food & Litter Supply Fund</option>
                      <option value="Spay, Neuter (Kapon) & Vaccination Fund">Spay, Neuter (Kapon) & Vaccination Fund</option>
                      <option value="Emergency Veterinary & Surgery Fund">Emergency Veterinary & Surgery Fund</option>
                      <option value="Senior & Special-Needs Cat Cabin Care">Senior & Special-Needs Cat Cabin Care</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer Summary & Checkout */}
          {cart.length > 0 && (
            <div className="p-5 bg-[#FFFDFB] border-t border-[#E8DFD8] space-y-3">
              <div className="space-y-1.5 text-xs text-[#5C4D43]">
                <div className="flex justify-between">
                  <span>Merchandise Subtotal:</span>
                  <span className="font-semibold text-[#281B15] tabular-nums">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#C45A2C]">
                  <span className="flex items-center gap-1">
                    <Heart className="w-3 h-3 fill-[#C45A2C]" />
                    Rescue Donation:
                  </span>
                  <span className="font-semibold tabular-nums">+{formatCurrency(donationAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Carbon-Neutral Shipping:</span>
                  <span className="font-semibold text-[#281B15] tabular-nums">
                    {shipping === 0 ? 'FREE' : formatCurrency(shipping)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#F0E8E0] text-sm font-bold text-[#281B15]">
                  <span>Total Investment:</span>
                  <span className="font-serif-brand text-base tabular-nums">{formatCurrency(grandTotal)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  onOpenCheckout();
                }}
                className="w-full py-3.5 bg-[#C45A2C] hover:bg-[#A9481E] text-white text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2"
              >
                <span>Proceed to Secure Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-center gap-2 text-[10px] text-[#8C7D73]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
                <span>256-Bit SSL Encrypted · Saved to Cloud Firestore</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
