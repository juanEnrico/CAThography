import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { Order } from '../types.ts';
import {
  X,
  ShieldCheck,
  CreditCard,
  Lock,
  CheckCircle,
  Heart,
  Printer,
  Sparkles,
  ArrowRight,
  Database,
} from 'lucide-react';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  donationAmount: number;
  donationFundTarget: string;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  donationAmount = 500,
  donationFundTarget = 'Cat Cabin Food & Litter Supply Fund',
}) => {
  const { cart, createOrder, formatCurrency, currentCurrency, setCurrency, availableCurrencies } = useApp();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('Philippines');

  // Simulated Payment fields
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('08/28');
  const [cardCvc, setCardCvc] = useState('892');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'applepay'>('card');

  const [isProcessing, setIsProcessing] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  if (!isOpen) return null;

  const subtotal = cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  const shipping = subtotal > 3500 || subtotal === 0 ? 0 : 180;
  const tax = Math.round(subtotal * 0.12 * 100) / 100;
  const grandTotal = subtotal + donationAmount + shipping + tax;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerEmail || !street || !city || !postalCode) return;

    setIsProcessing(true);

    try {
      const newOrder = await createOrder({
        customerName,
        customerEmail,
        shippingAddress: {
          street,
          city,
          state,
          postalCode,
          country,
        },
        items: [...cart],
        donationAmount,
        donationFundTarget,
        subtotal,
        tax,
        shipping,
        total: grandTotal,
      });

      setIsProcessing(false);
      setCompletedOrder(newOrder);
    } catch (err) {
      setIsProcessing(false);
      console.error('Order creation error:', err);
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm overflow-y-auto animate-in fade-in">
      <div className="bg-[#FAF7F2] rounded-2xl shadow-2xl border border-[#E0D5CB] w-full max-w-2xl my-8 overflow-hidden relative">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-[#FFFDFB] border-b border-[#E8DFD8] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#C45A2C]" />
            <h3 className="font-serif-brand text-xl font-bold text-[#281B15]">
              {completedOrder ? 'Order Confirmation & Receipt' : 'Secure Sanctuary Checkout'}
            </h3>
          </div>
          
          <div className="flex items-center gap-2">
            {!completedOrder && (
              <select
                value={currentCurrency}
                onChange={(e) => setCurrency(e.target.value as any)}
                aria-label="Checkout Currency"
                className="text-[11px] font-semibold bg-[#F3ECE4] text-[#281B15] py-1 px-2 rounded-lg border border-[#E0D5CB] cursor-pointer focus:outline-none"
              >
                {availableCurrencies.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.code}
                  </option>
                ))}
              </select>
            )}

            <button
              onClick={onClose}
              className="p-1.5 text-[#7A6B62] hover:text-[#281B15] rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        {completedOrder ? (
          <div className="p-6 sm:p-8 space-y-6 text-center animate-in fade-in">
            <div className="w-14 h-14 bg-[#ECFDF5] text-[#059669] rounded-full flex items-center justify-center mx-auto border border-[#A7F3D0]">
              <CheckCircle className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h4 className="font-serif-brand text-2xl font-bold text-[#281B15]">
                Order #{completedOrder.orderNumber} Confirmed
              </h4>
              <p className="text-xs text-[#5C4D43]">
                Your merchandise order has been saved to Cloud Firestore and dispatched to <strong className="text-[#281B15]">{completedOrder.customerEmail}</strong>.
              </p>
            </div>

            {/* Donation Certificate Banner */}
            <div className="p-4 bg-[#FFFDFB] rounded-xl border border-[#C45A2C]/30 text-left space-y-2 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-bold text-[#C45A2C]">
                <Heart className="w-4 h-4 fill-[#C45A2C]" />
                <span>CAThography Cat Cabin Support Receipt</span>
              </div>
              <p className="text-xs text-[#4A3B32] leading-relaxed">
                Thank you, <strong>{completedOrder.customerName}</strong>! Your purchase includes a <strong>{formatCurrency(completedOrder.donationAmount)}</strong> direct contribution allocated to the <em>{completedOrder.donationFundTarget}</em> in Laoag City, Ilocos Norte.
              </p>
            </div>

            {/* Itemized Recap */}
            <div className="p-4 bg-[#FFFDFB] rounded-xl border border-[#E8DFD8] text-left text-xs space-y-2">
              <p className="font-semibold text-[#281B15] border-b border-[#F0E8E0] pb-1.5">
                Purchased Sanctuary Merchandise:
              </p>
              {completedOrder.items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center text-[#5C4D43]">
                  <span>
                    {item.quantity}× {item.merchTitle} ({item.size} · {item.color})
                  </span>
                  <span className="font-mono font-medium">{formatCurrency(item.unitPrice * item.quantity)}</span>
                </div>
              ))}
              <div className="pt-2 border-t border-[#F0E8E0] flex justify-between font-bold text-[#281B15] text-sm">
                <span>Total Amount Charged:</span>
                <span className="font-serif-brand">{formatCurrency(completedOrder.total)}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={handlePrintReceipt}
                className="flex-1 py-3 px-4 bg-[#F2ECE4] hover:bg-[#EAE2D7] text-[#281B15] text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4" />
                <span>Print Official Receipt</span>
              </button>
              <button
                onClick={onClose}
                className="flex-1 py-3 px-4 bg-[#C45A2C] hover:bg-[#A9481E] text-white text-xs font-semibold rounded-lg transition-colors"
              >
                Return to Store
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitOrder} className="p-6 sm:p-8 space-y-6">
            {/* Contact Details */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-[#281B15] uppercase tracking-wider">
                  1. Shipping & Customer Details
                </h4>
                <div className="flex items-center gap-1 text-[11px] font-mono text-[#059669]">
                  <Database className="w-3.5 h-3.5" />
                  <span>Firestore Persistence</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="px-3.5 py-2.5 text-xs bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#C45A2C]"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address (for receipt & tracking) *"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="px-3.5 py-2.5 text-xs bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#C45A2C]"
                />
              </div>

              <input
                type="text"
                required
                placeholder="Street Address *"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#C45A2C]"
              />

              <div className="grid grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  placeholder="City *"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="px-3.5 py-2.5 text-xs bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#C45A2C]"
                />
                <input
                  type="text"
                  required
                  placeholder="State / Region *"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="px-3.5 py-2.5 text-xs bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#C45A2C]"
                />
                <input
                  type="text"
                  required
                  placeholder="Postal Code *"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="px-3.5 py-2.5 text-xs bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#C45A2C]"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div className="space-y-3 pt-2 border-t border-[#E8DFD8]">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-[#281B15] uppercase tracking-wider">
                  2. Secure Simulated Payment
                </h4>
                <div className="flex items-center gap-1 text-[10px] text-[#059669] font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>256-Bit Test Sandbox Active</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`flex-1 py-2 px-3 text-xs font-semibold rounded-lg border flex items-center justify-center gap-2 ${
                    paymentMethod === 'card'
                      ? 'border-[#C45A2C] bg-[#FAF0E6] text-[#281B15]'
                      : 'border-[#E0D5CB] bg-[#FFFDFB] text-[#5C4D43]'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Credit / Debit Card</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('applepay')}
                  className={`flex-1 py-2 px-3 text-xs font-semibold rounded-lg border flex items-center justify-center gap-2 ${
                    paymentMethod === 'applepay'
                      ? 'border-[#C45A2C] bg-[#FAF0E6] text-[#281B15]'
                      : 'border-[#E0D5CB] bg-[#FFFDFB] text-[#5C4D43]'
                  }`}
                >
                  <span> Pay / G Pay</span>
                </button>
              </div>

              {paymentMethod === 'card' && (
                <div className="space-y-2 p-3 bg-[#FFFDFB] rounded-xl border border-[#E0D5CB]">
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="Card Number"
                    className="w-full px-3 py-2 text-xs font-mono bg-[#FAF7F2] border border-[#E0D5CB] rounded-lg focus:outline-none"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM/YY"
                      className="px-3 py-2 text-xs font-mono bg-[#FAF7F2] border border-[#E0D5CB] rounded-lg focus:outline-none"
                    />
                    <input
                      type="text"
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value)}
                      placeholder="CVC"
                      className="px-3 py-2 text-xs font-mono bg-[#FAF7F2] border border-[#E0D5CB] rounded-lg focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Total Recap */}
            <div className="p-4 bg-[#F5EFEB] rounded-xl border border-[#E0D5CB] space-y-1.5 text-xs text-[#5C4D43]">
              <div className="flex justify-between">
                <span>Merch Items ({cart.reduce((a, b) => a + b.quantity, 0)}):</span>
                <span className="font-semibold text-[#281B15]">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#C45A2C]">
                <span>Rescue Care Donation:</span>
                <span className="font-semibold">+{formatCurrency(donationAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping:</span>
                <span className="font-semibold text-[#281B15]">
                  {shipping === 0 ? 'FREE' : formatCurrency(shipping)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E0D5CB] text-sm font-bold text-[#281B15]">
                <span>Total Amount:</span>
                <span className="font-serif-brand text-base">{formatCurrency(grandTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isProcessing}
              className="w-full py-3.5 bg-[#C45A2C] hover:bg-[#A9481E] disabled:bg-[#A8988C] text-white text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Saving Order to Firestore...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Authorize Order · {formatCurrency(grandTotal)}</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
