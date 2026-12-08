import React, { useState } from 'react';
import { Check, Copy, Download, Gift, Smartphone, Users, X } from 'lucide-react';
import { INFO_SECTIONS, PROMO_OFFERS, UI_COPY } from '../data/jaya9Data';
import { Language } from '../types/jaya9';
import { J9AppIcon } from './JayaIcons';

export type InfoModalType = 'promotions' | 'referral' | 'app' | 'about' | null;

interface PromoReferralModalProps {
  modalType: InfoModalType;
  language: Language;
  onClaimPromo: () => void;
  onClose: () => void;
}

export const PromoReferralModal: React.FC<PromoReferralModalProps> = ({
  modalType,
  language,
  onClaimPromo,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  if (!modalType) return null;

  const copy = UI_COPY[language];
  const info = INFO_SECTIONS[language];
  const referralLink = 'https://jaya9bangla.com/?ref=JAYA9VIP';

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(referralLink).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-lg rounded-2xl bg-white text-[#1E2235] shadow-2xl overflow-hidden max-h-[88vh] flex flex-col"
      >
        <div className="bg-[#2D328C] px-5 py-3.5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            {modalType === 'promotions' && <Gift className="w-5 h-5 text-amber-300" />}
            {modalType === 'referral' && <Users className="w-5 h-5 text-amber-300" />}
            {modalType === 'app' && <Smartphone className="w-5 h-5 text-amber-300" />}
            <h3 className="font-bold text-base">
              {modalType === 'promotions' && copy.promotionsTitle}
              {modalType === 'referral' && copy.referralTitle}
              {modalType === 'app' &&
                (language === 'bn' ? 'JAYA9 মোবাইল অ্যাপ' : 'JAYA9 Mobile App')}
              {modalType === 'about' && info.aboutTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-lg hover:bg-white/15 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {modalType === 'promotions' &&
            PROMO_OFFERS.map((offer) => (
              <div
                key={offer.id}
                className="rounded-xl border border-slate-200 p-4 space-y-2 bg-slate-50/70"
              >
                <div className="flex items-start justify-between gap-3">
                  <h4 className="font-bold text-sm sm:text-base text-[#1E2235]">
                    {language === 'bn' ? offer.titleBn : offer.titleEn}
                  </h4>
                  <span className="font-display font-extrabold text-lg text-[#ED6E0A] shrink-0">
                    {offer.rate}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {language === 'bn' ? offer.descBn : offer.descEn}
                </p>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-medium text-slate-500">
                    {language === 'bn' ? offer.turnoverBn : offer.turnoverEn}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onClaimPromo();
                    }}
                    className="px-4 py-1.5 rounded-lg bg-[#ED6E0A] hover:bg-[#d96207] text-white text-xs font-bold"
                  >
                    {language === 'bn' ? 'বোনাস নিন' : 'Claim Bonus'}
                  </button>
                </div>
              </div>
            ))}

          {modalType === 'referral' && (
            <div className="space-y-4">
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-1.5">
                <h4 className="font-bold text-sm sm:text-base text-[#1E2235]">
                  {language === 'bn'
                    ? 'প্রতি বন্ধুর নিবন্ধনে ৳৫০০ বোনাস!'
                    : 'Earn ৳500 Bonus Per Friend Referral!'}
                </h4>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {language === 'bn'
                    ? 'আপনার ব্যক্তিগত রেফারেল লিংক বন্ধুদের সাথে শেয়ার করুন এবং আজীবন কমিশন ও তাৎক্ষণিক বোনাস পান।'
                    : 'Share your personal invite link with friends to unlock instant bonus credits and ongoing commission rewards.'}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={referralLink}
                  className="flex-1 px-3 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs sm:text-sm font-mono text-slate-700"
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-4 py-2.5 rounded-xl bg-[#2D328C] text-white text-xs font-bold flex items-center gap-1.5 shrink-0"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied
                    ? language === 'bn'
                      ? 'কপি হয়েছে'
                      : 'Copied'
                    : language === 'bn'
                    ? 'কপি করুন'
                    : 'Copy'}
                </button>
              </div>
            </div>
          )}

          {modalType === 'app' && (
            <div className="space-y-4 text-center py-2">
              <div className="flex justify-center">
                <J9AppIcon className="w-16 h-16" />
              </div>
              <div className="space-y-1.5">
                <h4 className="font-bold text-lg">
                  {language === 'bn' ? 'JAYA9 Android APK ডাউনলোড' : 'Download JAYA9 Android App'}
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
                  {language === 'bn'
                    ? 'অ্যান্ড্রয়েড ফোনে দ্রুত লগইন, লাইভ ক্রিকেট স্কোর এবং ওয়ান-ট্যাপ গেমিং অভিজ্ঞতার জন্য অফিসিয়াল মোবাইল অ্যাপ ব্যবহার করুন।'
                    : 'Install the JAYA9 mobile web app on Android or iOS for instant login, live cricket odds, and smooth one-tap gameplay.'}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-left text-xs text-slate-700 space-y-1">
                <p>
                  <strong>1.</strong>{' '}
                  {language === 'bn'
                    ? 'ব্রাউজার মেনু থেকে "Add to Home Screen" নির্বাচন করুন।'
                    : 'Tap "Add to Home Screen" in your mobile browser menu.'}
                </p>
                <p>
                  <strong>2.</strong>{' '}
                  {language === 'bn'
                    ? 'অথবা Android APK প্যাকেজ (v4.2 • 18 MB) সংরক্ষণ করুন।'
                    : 'Or save the Android APK package (v4.2 • 18 MB) directly.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-xl bg-[#7367F0] hover:bg-[#5f52e8] text-white font-bold text-sm inline-flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                {language === 'bn' ? 'ঠিক আছে, বুঝেছি' : 'Got It'}
              </button>
            </div>
          )}

          {modalType === 'about' && (
            <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
              <p>{info.aboutBody}</p>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 rounded-xl bg-[#2D328C] text-white font-bold text-sm"
              >
                {language === 'bn' ? 'বন্ধ করুন' : 'Close'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
