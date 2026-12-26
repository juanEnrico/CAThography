import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { InquiryType } from '../types.ts';
import {
  Send,
  Heart,
  Camera,
  MapPin,
  Clock,
  Phone,
  Mail,
  ChevronDown,
  CheckCircle2,
} from 'lucide-react';

export const ContactView: React.FC = () => {
  const { submitInquiry, cats, setActiveView } = useApp();

  const [inquiryType, setInquiryType] = useState<InquiryType>('merch_inquiry');
  const [applicantName, setApplicantName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [addressOrCity, setAddressOrCity] = useState('');
  const [selectedCatId, setSelectedCatId] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // FAQ Accordion State
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicantName || !email || !message) return;

    const targetCat = cats.find((c) => c.id === selectedCatId);

    submitInquiry({
      type: inquiryType,
      targetCatId: selectedCatId || undefined,
      targetCatName: targetCat ? targetCat.name : undefined,
      applicantName,
      email,
      phone,
      addressOrCity,
      message,
    });

    setSubmitted(true);
  };

  const resetForm = () => {
    setApplicantName('');
    setEmail('');
    setPhone('');
    setAddressOrCity('');
    setSelectedCatId('');
    setMessage('');
    setSubmitted(false);
  };

  const faqs = [
    {
      q: 'How does the CAThography Souvenir Shop sustain our rescued cats?',
      a: 'The CAThography Souvenir Shop was created as our rescue livelihood. Proceeds from cat-themed shirts, hoodies, tote bags, ceramic mugs, and keepsakes directly sustain daily cat food, litter, quarantine care, vaccinations, spay/neuter (kapon) procedures, and emergency vet bills for the 60+ cats living at the CAThography Cat Cabin.',
    },
    {
      q: 'How can I support or sponsor a rescue cat at the Cat Cabin?',
      a: 'You can support our rescues by ordering from the CAThography Souvenir Shop, adding a direct care donation at checkout, donating cat food or litter supplies, or sending a sponsorship message through this form.',
    },
    {
      q: 'What is the CAThography Cat Cabin?',
      a: 'Founded in 2018 by independent rescuer Sheena Leigh Cabuyaban in Laoag City, Ilocos Norte, the CAThography Cat Cabin is a cage-free refuge and retirement home where rescued, injured, and special-needs stray cats live safely with enrichment, furniture, and dedicated daily care.',
    },
    {
      q: 'Can we collaborate on spay/neuter (kapon) advocacy or bulk souvenir orders?',
      a: 'Yes! We actively campaign for accessible, systematic spay-and-neuter (kapon) programs and welcome partnerships with local clinics, rescuers, and supporters. Select "Merchandise & Orders" or "General & Collaboration" in the form to connect with us.',
    },
  ];

  return (
    <section className="py-12 bg-[#FAF7F2] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Header */}
        <div className="space-y-3 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#C45A2C] uppercase tracking-wider">
            <span>Direct Inquiries</span>
            <span aria-hidden="true">·</span>
            <span>Laoag City, Ilocos Norte</span>
          </div>
          <h2 className="font-serif-brand text-3xl sm:text-4xl font-bold text-[#281B15] tracking-tight">
            Connect With Sheena & CAThography Cat Cabin
          </h2>
          <p className="text-sm text-[#5C4D43] leading-relaxed">
            Whether inquiring about CAThography Souvenir Shop orders, donating cat food and supplies, sponsoring medical or spay/neuter (kapon) care, or collaborating on animal welfare advocacy, our team would love to hear from you.
          </p>
        </div>

        {/* Main Grid: Form Left, Info & FAQ Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Interactive Form */}
          <div className="lg:col-span-7 bg-[#FFFDFB] rounded-2xl border border-[#E0D5CB] p-6 sm:p-10 shadow-sm">
            {submitted ? (
              <div className="text-center py-12 space-y-4 animate-in fade-in">
                <CheckCircle2 className="w-12 h-12 text-[#C45A2C] mx-auto" />
                <h3 className="font-serif-brand text-2xl font-bold text-[#281B15]">
                  Inquiry Received
                </h3>
                <p className="text-sm text-[#5C4D43] max-w-md mx-auto">
                  Thank you, {applicantName}. Your message has been routed to our coordinators and logged in our live dashboard. We will be in touch shortly.
                </p>
                <div className="pt-4">
                  <button
                    onClick={resetForm}
                    className="px-6 py-2.5 bg-[#2A1B14] hover:bg-[#C45A2C] text-white text-xs font-semibold rounded-lg transition-colors"
                  >
                    Submit Another Inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Inquiry Type Segmented Switcher */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-[#281B15]">
                    Inquiry Category
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      { id: 'merch_inquiry', label: 'Merchandise & Orders' },
                      { id: 'sponsorship_inquiry', label: 'Cat Sponsorship & Care' },
                      { id: 'general_contact', label: 'General & Collaboration' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setInquiryType(tab.id as InquiryType)}
                        className={`py-2.5 px-3 text-xs font-semibold rounded-lg transition-all border ${
                          inquiryType === tab.id
                            ? 'border-[#C45A2C] bg-[#FAF0E6] text-[#281B15]'
                            : 'border-[#E0D5CB] bg-[#FFFDFB] text-[#5C4D43] hover:bg-[#F5EFEB]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Personal Information */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#281B15]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Arthur Miller"
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs bg-[#FAF7F2] border border-[#E0D5CB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#C45A2C]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#281B15]">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="arthur@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs bg-[#FAF7F2] border border-[#E0D5CB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#C45A2C]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#281B15]">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      placeholder="+63 917 000 0000"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs bg-[#FAF7F2] border border-[#E0D5CB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#C45A2C]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#281B15]">
                      City & Province / Region
                    </label>
                    <input
                      type="text"
                      placeholder="Laoag City, Ilocos Norte"
                      value={addressOrCity}
                      onChange={(e) => setAddressOrCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs bg-[#FAF7F2] border border-[#E0D5CB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#C45A2C]"
                    />
                  </div>
                </div>

                {/* Optional Sanctuary Cat Sponsorship Selector */}
                {inquiryType === 'sponsorship_inquiry' && (
                  <div className="p-4 bg-[#FAF7F2] rounded-xl border border-[#E8DFD8] space-y-3 animate-in fade-in">
                    <p className="text-xs font-bold text-[#C45A2C] uppercase tracking-wider">
                      Sanctuary Cat Sponsorship Details
                    </p>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#281B15]">
                        Select a Rescue Cat to Sponsor (Optional)
                      </label>
                      <select
                        value={selectedCatId}
                        onChange={(e) => setSelectedCatId(e.target.value)}
                        className="w-full px-3.5 py-2 text-xs bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#C45A2C]"
                      >
                        <option value="">General Sanctuary Medical Fund</option>
                        {cats.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.breed})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {/* Message */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#281B15]">
                    Message / Note for Sheena & CAThography Team *
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Tell us about your Souvenir Shop order, food/supply donation, or Cat Cabin sponsorship..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full p-3.5 text-xs bg-[#FAF7F2] border border-[#E0D5CB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#C45A2C]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#C45A2C] hover:bg-[#A9481E] text-white text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Inquiry</span>
                </button>
              </form>
            )}
          </div>

          {/* Right Column: Sanctuary Info, Official Socials & FAQ */}
          <div className="lg:col-span-5 space-y-8">
            {/* Sanctuary Info Card */}
            <div className="p-6 bg-[#FFFDFB] rounded-2xl border border-[#E0D5CB] space-y-4">
              <h3 className="font-serif-brand text-xl font-bold text-[#281B15]">
                CAThography Cat Cabin
              </h3>

              <div className="space-y-3 text-xs text-[#5C4D43]">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#C45A2C] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#281B15]">Independent Cage-Free Cat Sanctuary</p>
                    <p>Laoag City, Ilocos Norte, Philippines</p>
                    <p className="text-[#8C7D73]">Established 2018 by Sheena Leigh Cabuyaban</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-[#C45A2C] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#281B15]">Official Social Channels</p>
                    <p>Facebook: <strong className="text-[#281B15]">CAThography / CAThography Cat Cabin</strong></p>
                    <p>TikTok: <strong className="text-[#281B15]">CAThography</strong> (“Catmom ng TikTok”)</p>
                    <p>YouTube: <strong className="text-[#281B15]">CAThography Channel</strong></p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#C45A2C] shrink-0" />
                  <span>sheenaleighcabuyaban535@gmail.com</span>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveView('visit');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full py-2.5 px-4 bg-[#FAF0E6] hover:bg-[#F3E2D2] text-[#C45A2C] border border-[#EED7C5] text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Open Interactive Laoag City Map (Visit Us) →</span>
                  </button>
                </div>
              </div>
            </div>

            {/* FAQ Accordion */}
            <div className="space-y-3">
              <h4 className="font-serif-brand text-lg font-bold text-[#281B15]">
                Frequently Asked Questions
              </h4>

              <div className="space-y-2">
                {faqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className="bg-[#FFFDFB] rounded-xl border border-[#E8DFD8] overflow-hidden"
                  >
                    <button
                      onClick={() => setOpenFaqIdx(openFaqIdx === idx ? null : idx)}
                      className="w-full p-4 text-left text-xs font-semibold text-[#281B15] flex items-center justify-between gap-2"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#7A6B62] transition-transform ${
                          openFaqIdx === idx ? 'rotate-180 text-[#C45A2C]' : ''
                        }`}
                      />
                    </button>
                    {openFaqIdx === idx && (
                      <div className="px-4 pb-4 text-xs text-[#5C4D43] leading-relaxed border-t border-[#F5EFEB] pt-2">
                        {faq.a}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
