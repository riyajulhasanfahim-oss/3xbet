import React, { useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import { Language, UserSession, WalletTransaction } from '../types/jaya9';

interface MemberReferralViewProps {
  language: Language;
  session: UserSession;
  transactions: WalletTransaction[];
}

export const MemberReferralView: React.FC<MemberReferralViewProps> = ({
  language,
  session,
  transactions,
}) => {
  const [activeTab, setActiveTab] = useState<'claim' | 'downline'>('claim');
  const [sharedCopied, setSharedCopied] = useState(false);

  const referralCode = session.referralCode || 'GM45UR32984';
  const totalDeposit = transactions
    .filter((t) => t.type === 'deposit')
    .reduce((sum, t) => sum + t.amount, 0);
  const turnoverReq = session.turnoverRequired ?? 0;
  const turnoverDone = session.turnoverCompleted ?? 0;

  const handleShare = () => {
    const shareText =
      language === 'bn'
        ? `3XBET-এ আমার রেফারেল কোড ${referralCode} দিয়ে নিবন্ধন করুন এবং ৩৫০% স্বাগতম বোনাস পান! https://3xbet.com/?ref=${referralCode}`
        : `Join 3XBET with my referral code ${referralCode} and unlock up to 350% welcome bonus! https://3xbet.com/?ref=${referralCode}`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText).catch(() => {});
    }
    setSharedCopied(true);
    window.setTimeout(() => setSharedCopied(false), 2200);
  };

  return (
    <div className="bg-[#E5E7EB] min-h-[calc(100vh-140px)] pb-20 flex flex-col">
      {/* Top Tabs matching Screenshot 6 */}
      <div className="max-w-xl w-full mx-auto px-3 pt-4 pb-5">
        <div className="grid grid-cols-2 gap-3 mb-7">
          <button
            type="button"
            onClick={() => setActiveTab('claim')}
            className={`py-2.5 rounded text-sm font-bold transition-colors shadow-xs ${
              activeTab === 'claim'
                ? 'bg-[#182885] text-white'
                : 'bg-white text-[#182885] border border-[#182885]'
            }`}
          >
            {language === 'bn' ? 'দাবী' : 'Claim'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('downline')}
            className={`py-2.5 rounded text-sm font-bold transition-colors shadow-xs ${
              activeTab === 'downline'
                ? 'bg-[#182885] text-white'
                : 'bg-white text-[#182885] border border-[#182885]'
            }`}
          >
            Downline Report
          </button>
        </div>

        {activeTab === 'claim' ? (
          <div className="space-y-4">
            <div className="text-center text-sm font-medium text-slate-600">
              {language === 'bn' ? 'সুপারিশ' : 'Referral Code'}
            </div>

            <div className="max-w-xs mx-auto space-y-2.5">
              <div className="w-full py-2.5 px-4 rounded bg-white border border-slate-300 text-center font-display font-bold text-base text-[#1E2235] tracking-wider shadow-2xs">
                {referralCode}
              </div>

              <button
                type="button"
                onClick={handleShare}
                className="w-full py-2.5 px-4 rounded bg-[#ED6E0A] hover:bg-[#d96207] text-white font-bold text-sm shadow transition-colors flex items-center justify-center gap-2"
              >
                {sharedCopied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                <span>
                  {sharedCopied
                    ? language === 'bn'
                      ? 'লিংক কপি হয়েছে!'
                      : 'Invite Link Copied!'
                    : language === 'bn'
                    ? 'এখন শেয়ার'
                    : 'Share Now'}
                </span>
              </button>
            </div>

            <div className="pt-2 flex items-center justify-between text-xs sm:text-sm text-[#1E2235] px-1">
              <span>{language === 'bn' ? 'মেয়াদ শেষ হওয়া তারিখ :  -' : 'Expiry Date : -'}</span>
              <span className="font-bold">No Expired</span>
            </div>
          </div>
        ) : (
          <div className="rounded-lg bg-white border border-slate-200 p-4 space-y-3 text-xs sm:text-sm">
            <div className="flex items-center justify-between font-bold text-[#182885] border-b border-slate-200 pb-2">
              <span>{language === 'bn' ? 'ডাউনলাইন সদস্য' : 'Downline Members'}</span>
              <span>{language === 'bn' ? 'মোট কমিশন: ৳ 0.00' : 'Commission: ৳ 0.00'}</span>
            </div>
            <p className="text-slate-500 text-center py-6">
              {language === 'bn'
                ? 'এখনো কোনো ডাউনলাইন সদস্য নিবন্ধন করেনি। আপনার রেফারেল কোড শেয়ার করুন!'
                : 'No downline referrals yet. Share your code above to start earning!'}
            </p>
          </div>
        )}
      </div>

      {/* Bottom Deep Navy Referral Stats Panel matching Screenshot 6 */}
      <div className="mt-auto bg-[#15227A] text-white px-4 py-6">
        <div className="max-w-xl mx-auto space-y-3.5 text-sm">
          <div className="grid grid-cols-[120px_1fr] items-center gap-3">
            <span className="font-bold text-white/95">Free Bonus ৳</span>
            <div className="py-2 px-4 rounded bg-white text-[#1E2235] text-center font-display font-bold tabular-nums">
              {session.bonusClaimed.toFixed(2)}
            </div>
          </div>

          <div className="grid grid-cols-[120px_1fr] items-center gap-3">
            <span className="font-bold text-white/95">
              {language === 'bn' ? 'আমানত' : 'Deposit'}
            </span>
            <div className="py-2 px-4 rounded bg-white text-[#1E2235] text-center font-display font-bold tabular-nums">
              {totalDeposit.toFixed(2)} / 0.00
            </div>
          </div>

          <div className="grid grid-cols-[120px_1fr] items-center gap-3">
            <span className="font-bold text-white/95">
              {language === 'bn' ? 'টার্নওভার' : 'Turnover'}
            </span>
            <div className="py-2 px-4 rounded bg-white text-[#1E2235] text-center font-display font-bold tabular-nums">
              {turnoverDone.toFixed(2)} / {turnoverReq.toFixed(2)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
