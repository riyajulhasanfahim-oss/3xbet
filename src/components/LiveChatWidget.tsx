import React, { useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import { UI_COPY } from '../data/jaya9Data';
import { Language } from '../types/jaya9';

interface LiveChatWidgetProps {
  language: Language;
  externalOpenSignal?: number;
}

interface ChatMessage {
  id: string;
  sender: 'agent' | 'user';
  text: string;
}

export const LiveChatWidget: React.FC<LiveChatWidgetProps> = ({
  language,
  externalOpenSignal = 0,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  React.useEffect(() => {
    if (externalOpenSignal > 0) {
      setIsOpen(true);
    }
  }, [externalOpenSignal]);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'agent',
      text:
        language === 'bn'
          ? 'আসসালামু আলাইকুম! 3XBET সাপোর্টে স্বাগতম। ডিপোজিট, ১২% বোনাস বা ক্রিকেট এক্সচেঞ্জ নিয়ে কীভাবে সাহায্য করতে পারি?'
          : 'Hello! Welcome to 3XBET Support. How can we help with deposits, 12% bonus, or Cricket Exchange?',
    },
  ]);

  const copy = UI_COPY[language];

  const handleSend = (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean) return;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: clean,
    };

    const lower = clean.toLowerCase();
    let reply =
      language === 'bn'
        ? 'আপনার বার্তার জন্য ধন্যবাদ! আমাদের সাপোর্ট টিম ২৪/৭ সক্রিয় রয়েছে। ডিপোজিট ও বোনাসের জন্য নিচের "জমা করুন" বাটন ব্যবহার করুন।'
        : 'Thanks for reaching out! Our team is available 24/7. You can test instant deposits and bonuses right inside the Deposit tab.';

    if (lower.includes('bonus') || lower.includes('বোনাস') || lower.includes('12')) {
      reply =
        language === 'bn'
          ? 'প্রতিটি জমার ওপর আপনি পাচ্ছেন ৩% তাৎক্ষণিক + ৯% রিলোড = মোট ১২% বোনাস (১x রোলওভার)।'
          : 'Every deposit earns 3% instant + 9% reload = 12% total bonus with 1x rollover.';
    } else if (lower.includes('deposit') || lower.includes('জমা') || lower.includes('bkash')) {
      reply =
        language === 'bn'
          ? 'বিকাশ, নগদ ও রকেট মাধ্যমে ন্যূনতম ২০০ টাকা থেকে তাৎক্ষণিক ডিপোজিট করা যায়।'
          : 'Instant deposits via bKash, Nagad, and Rocket start from ৳200.';
    }

    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: `a-${Date.now() + 1}`, sender: 'agent', text: reply },
    ]);
    setInput('');
  };

  return (
    <>
      {/* Floating Chat Button matching Screenshot 1 & 2 */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={copy.supportTitle}
        className="fixed right-3 bottom-16 md:bottom-6 z-40 w-14 h-14 rounded-full bg-[#ED6E0A] hover:bg-[#d96207] text-white shadow-lg flex items-center justify-center active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D328C]"
      >
        {isOpen ? (
          <X className="w-6 h-6" />
        ) : (
          <MessageCircle className="w-7 h-7 fill-white text-[#ED6E0A]" />
        )}
      </button>

      {/* Support Chat Panel */}
      {isOpen && (
        <div className="fixed right-3 bottom-32 md:bottom-24 z-50 w-[calc(100vw-24px)] max-w-[340px] rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
          <div className="bg-[#2D328C] text-white px-4 py-3 flex items-center justify-between">
            <span className="font-bold text-sm">{copy.supportTitle}</span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3 h-64 overflow-y-auto space-y-2.5 bg-slate-50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#2D328C] text-white'
                      : 'bg-white border border-slate-200 text-slate-800'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          {/* Quick prompts */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex flex-wrap gap-1.5">
            {(language === 'bn'
              ? ['১২% বোনাস?', 'ডিপোজিট মাধ্যম?']
              : ['12% Bonus?', 'Deposit Methods?']
            ).map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSend(q)}
                className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-[11px] font-medium text-slate-700"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={copy.supportPlaceholder}
              className="flex-1 px-3 py-2 rounded-lg bg-slate-100 text-xs focus:outline-none focus:ring-1 focus:ring-[#2D328C]"
            />
            <button
              type="submit"
              aria-label={copy.sendBtn}
              className="w-9 h-9 rounded-lg bg-[#ED6E0A] text-white flex items-center justify-center shrink-0 hover:bg-[#d96207]"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
