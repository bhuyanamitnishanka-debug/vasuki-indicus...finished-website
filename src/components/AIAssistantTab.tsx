import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Message, Product } from '../types';
import { Send, Upload, Sparkles, AlertCircle, ShoppingBag, ArrowRight, User, Trash2 } from 'lucide-react';
import { PRODUCTS } from '../products';

interface AIAssistantTabProps {
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

// Curated high-quality preset images to allow rapid testing of Gemini Vision!
const PRESET_SCENARIOS = [
  {
    id: 'preset-kitchen',
    name: 'Granite Kitchen Counter',
    category: 'kitchen',
    imageUrl: 'https://images.unsplash.com/photo-1618220179428-22790b461013?q=80&w=600&auto=format&fit=crop',
    suggestion: 'Which of your Agni kitchen appliances would harmonize with this clean modern granite countertop? Analyze the lighting and tone.'
  },
  {
    id: 'preset-living-room',
    name: 'Cozy Accent Alcove',
    category: 'decor',
    imageUrl: 'https://images.unsplash.com/photo-1600121848594-d8644e57abab?q=80&w=600&auto=format&fit=crop',
    suggestion: 'Recommend home decorating pieces that would enrich this oak-accented floor space. Is a jute runner appropriate?'
  },
  {
    id: 'preset-wardrobe',
    name: 'Linen Apparel Outfit',
    category: 'shoes',
    imageUrl: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?q=80&w=600&auto=format&fit=crop',
    suggestion: 'I am planning an ethnic festive look with raw silk and linen. Which Vasuki Steps footwear should I choose and how do I style them?'
  }
];

export default function AIAssistantTab({ onSelectProduct, onAddToCart }: AIAssistantTabProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      text: `Welcome to the Sanctuary of **Vasuki Indicus**. I am your personal shopping curator and design assistant. 

I can analyze your personal living spaces, kitchen layouts, or wardrobe selections using **Gemini Vision**. 

**How you can interact with me:**
1. **Chat:** Ask me about the materials, history, or sizing of our products.
2. **Visual Analysis:** Click on one of our high-resolution preset spaces below, or upload a photo of your own room or outfit. I will instantly analyze the tones and recommend complementing items!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [inputText, setInputText] = useState('');
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Handle standard file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      setErrorMessage("File is too large. Please upload an image under 8MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setAttachedImage(reader.result as string);
      setErrorMessage(null);
    };
    reader.onerror = () => {
      setErrorMessage("Could not read image file.");
    };
    reader.readAsDataURL(file);
  };

  // Quick select preset scenario
  const handleSelectPreset = (preset: typeof PRESET_SCENARIOS[0]) => {
    setAttachedImage(preset.imageUrl);
    setInputText(preset.suggestion);
  };

  // Convert "data:image/jpeg;base64,xxxx" to just "xxxx" for API transfer
  const extractRawBase64 = (dataUrl: string): string => {
    const parts = dataUrl.split(',');
    return parts.length > 1 ? parts[1] : parts[0];
  };

  // Detect which products are mentioned in a text response to suggest them dynamically
  const getDetectedProducts = (text: string): Product[] => {
    const textLower = text.toLowerCase();
    return PRODUCTS.filter(prod => {
      // check if ID or parts of title is mentioned
      const idMatch = textLower.includes(prod.id.toLowerCase());
      const nameParts = prod.name.toLowerCase().split(' ');
      const keyPartsMatched = nameParts.filter(part => part.length > 4 && textLower.includes(part)).length >= 2;
      return idMatch || keyPartsMatched;
    });
  };

  // Send message to Express API
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() && !attachedImage) return;

    const userMsgId = `msg-${Date.now()}`;
    const userText = inputText.trim() || "Analyze this attached image and recommend coordinating products.";
    const userImage = attachedImage;

    // Clear inputs immediately for better UX
    setInputText('');
    setAttachedImage(null);
    setIsLoading(true);
    setErrorMessage(null);

    // Add user message to log
    setMessages(prev => [
      ...prev,
      {
        id: userMsgId,
        role: 'user',
        text: userText,
        imageUrl: userImage || undefined,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);

    try {
      // Compile history (excluding welcome and current message)
      const formattedHistory = messages
        .filter(m => m.id !== 'welcome')
        .slice(-6) // Limit history context for performance
        .map(m => ({
          role: m.role,
          text: m.text
        }));

      let requestBody: any = {
        message: userText,
        history: formattedHistory
      };

      if (userImage) {
        // If it starts with http, we can pass it as reference or download it.
        // But since Gemini API needs inlineData, let's convert HTTP to base64 if it's a preset.
        // For preset images, since they are Unsplash URLs, we will fetch them on client, base64 encode them, and send!
        let finalBase64 = '';
        if (userImage.startsWith('data:')) {
          finalBase64 = extractRawBase64(userImage);
        } else {
          // It's a preset URL, let's fetch it and base64 it
          try {
            const response = await fetch(userImage);
            const blob = await response.blob();
            const reader = new FileReader();
            finalBase64 = await new Promise<string>((resolve) => {
              reader.onloadend = () => {
                const res = reader.result as string;
                resolve(extractRawBase64(res));
              };
              reader.readAsDataURL(blob);
            });
          } catch (fetchErr) {
            console.error("Could not fetch preset image for base64 compilation:", fetchErr);
            // Fallback: send text with URL instruction
            requestBody.message += ` (Analyzing image URL: ${userImage})`;
          }
        }

        if (finalBase64) {
          requestBody.imageBase64 = finalBase64;
          requestBody.mimeType = "image/jpeg";
        }
      }

      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to communicate with AI server.");
      }

      const data = await response.json();

      setMessages(prev => [
        ...prev,
        {
          id: `msg-${Date.now()}`,
          role: 'model',
          text: data.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (err: any) {
      console.error("AI Assistant error:", err);
      setErrorMessage(err.message || "An unexpected error occurred. Please check your network and Gemini API credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-[72vh] rounded-none overflow-hidden border border-white/10 bg-[#121212] shadow-2xl" id="ai-assistant-tab">
      
      {/* Left Column: Visual Presets & Instructions */}
      <div className="w-full lg:w-80 bg-[#161616] p-4 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/10">
        <div>
          <div className="flex items-center gap-2 text-[#c5a059] font-serif font-bold text-sm mb-4 uppercase tracking-widest">
            <Sparkles className="text-[#c5a059]" size={16} />
            <span>Vision Presets</span>
          </div>
          <p className="text-[12px] text-white/60 mb-4 leading-relaxed font-light">
            Click any curated scene below to attach it as a design project for Gemini's style analysis:
          </p>

          <div className="space-y-3">
            {PRESET_SCENARIOS.map((preset) => (
              <button
                key={preset.id}
                onClick={() => handleSelectPreset(preset)}
                className="w-full text-left bg-[#1a1a1a] border border-white/5 hover:border-[#c5a059] rounded-none overflow-hidden p-2.5 flex gap-3 transition-all duration-200 group hover:shadow-md"
              >
                <div className="w-12 h-12 rounded-none overflow-hidden shrink-0 bg-black">
                  <img
                    src={preset.imageUrl}
                    alt={preset.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="flex flex-col justify-center min-w-0">
                  <span className="text-[12px] font-bold text-white group-hover:text-[#c5a059] truncate italic">{preset.name}</span>
                  <span className="text-[10px] text-white/40 capitalize font-light">{preset.category} template</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-white/10">
          <div className="flex items-start gap-2.5 text-xs text-white/50 bg-[#1a1a1a] border border-white/5 p-3 rounded-none">
            <Sparkles className="text-[#c5a059] shrink-0 mt-0.5" size={14} />
            <div className="leading-relaxed font-light">
              <span className="font-bold text-[#c5a059]">Vasuki Guide</span> is calibrated with real specifications, materials, and Zardozi craftsmanship to provide professional recommendations.
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Chat Window */}
      <div className="flex-1 flex flex-col bg-[#0d0d0d]">
        
        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 max-h-[50vh] md:max-h-none">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            const detectedProds = !isUser ? getDetectedProducts(msg.text) : [];

            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {/* Avatar */}
                {!isUser && (
                  <div className="w-8 h-8 rounded-full bg-[#c5a059] flex items-center justify-center text-black text-xs font-serif font-bold shrink-0 shadow-sm border border-white/10">
                    V
                  </div>
                )}

                <div className={`flex flex-col max-w-[82%] ${isUser ? 'items-end' : 'items-start'}`}>
                  {/* Bubble */}
                  <div
                    className={`rounded-none p-4 shadow-xl text-xs md:text-sm leading-relaxed ${
                      isUser
                        ? 'bg-[#c5a059] text-black font-semibold rounded-none'
                        : 'bg-[#161616] text-white/90 border border-white/10 rounded-none'
                    }`}
                  >
                    {/* Attached Image inside bubble */}
                    {msg.imageUrl && (
                      <div className="mb-3 max-w-xs rounded-none overflow-hidden border border-white/10 shadow-sm">
                        <img
                          src={msg.imageUrl}
                          alt="Attached visualization project"
                          className="w-full object-cover max-h-48"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}

                    {/* Text block */}
                    <div className="markdown-body whitespace-pre-line text-[13px]">
                      {msg.text}
                    </div>
                  </div>

                  {/* Attachment Cards for Detected Products */}
                  {detectedProds.length > 0 && (
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-md">
                      {detectedProds.map((prod) => (
                        <div
                          key={prod.id}
                          className="bg-[#161616] border border-white/10 rounded-none p-2.5 flex gap-2.5 items-center hover:border-[#c5a059] hover:shadow-xl transition-all duration-200"
                        >
                          <img
                            src={prod.imageUrl}
                            alt={prod.name}
                            className="w-10 h-10 rounded-none object-cover bg-black shrink-0 cursor-pointer"
                            onClick={() => onSelectProduct(prod)}
                            referrerPolicy="no-referrer"
                          />
                          <div className="flex-1 min-w-0">
                            <h4
                              onClick={() => onSelectProduct(prod)}
                              className="text-[11px] font-bold text-white truncate hover:text-[#c5a059] cursor-pointer"
                            >
                              {prod.name}
                            </h4>
                            <span className="text-[10px] font-serif font-bold text-[#c5a059]">${prod.price}</span>
                          </div>
                          <button
                            onClick={() => onAddToCart(prod)}
                            className="p-1.5 bg-white hover:bg-[#c5a059] text-black hover:text-black rounded-none transition-colors duration-150 cursor-pointer"
                            title="Quick Add"
                          >
                            <ShoppingBag size={11} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Timestamp */}
                  <span className="text-[9px] text-white/30 mt-1 px-1">{msg.timestamp}</span>
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center text-white text-xs font-bold shrink-0 border border-white/10">
                    <User size={13} />
                  </div>
                )}
              </div>
            );
          })}

          {/* Loader */}
          {isLoading && (
            <div className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-full bg-[#c5a059] flex items-center justify-center text-black text-xs font-serif font-bold shrink-0 animate-pulse">
                V
              </div>
              <div className="bg-[#161616] border border-white/10 rounded-none p-4 max-w-[80%] flex items-center gap-3">
                <span className="text-xs text-white/50 font-medium">Vasuki design team is analyzing your space...</span>
                <span className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-[#c5a059] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-[#c5a059] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-[#c5a059] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </span>
              </div>
            </div>
          )}

          {/* Error Message */}
          {errorMessage && (
            <div className="flex gap-2 items-center bg-red-950/40 border border-red-500/20 rounded-none p-3.5 text-xs text-red-300">
              <AlertCircle size={14} className="shrink-0 text-red-400" />
              <p className="flex-1 font-light">{errorMessage}</p>
              <button
                onClick={() => setErrorMessage(null)}
                className="text-[10px] underline font-semibold cursor-pointer uppercase tracking-wider"
              >
                Dismiss
              </button>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Selected image preview bar */}
        {attachedImage && (
          <div className="px-4 py-3 bg-[#161616] border-t border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-none overflow-hidden border border-white/10">
                <img
                  src={attachedImage}
                  alt="Attachment preview"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="text-left">
                <p className="text-[11px] font-bold text-[#c5a059]">Project Image Attached</p>
                <p className="text-[9px] text-white/40">Ready for Gemini Vision analysis</p>
              </div>
            </div>
            <button
              onClick={() => setAttachedImage(null)}
              className="text-[#c5a059] hover:text-red-400 p-1.5 rounded-none hover:bg-white/5 transition-colors"
              title="Remove Attachment"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}

        {/* Input Bar */}
        <form onSubmit={handleSendMessage} className="p-4 bg-[#121212] border-t border-white/10 flex gap-2 items-center">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*"
            className="hidden"
          />
          <button
            id="attach-image-btn"
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2.5 bg-[#1c1c1c] hover:bg-[#252525] text-white/70 hover:text-white rounded-none border border-white/10 transition-colors shrink-0 cursor-pointer"
            title="Attach Photo for Gemini Vision"
          >
            <Upload size={16} />
          </button>

          <input
            id="chat-input-field"
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={attachedImage ? "Ask Vasuki Guide about this attached project image..." : "Inquire about premium shoes, kitchenware, or decor..."}
            className="flex-1 bg-[#1c1c1c] border border-white/10 rounded-none px-4 py-2.5 text-xs md:text-sm text-white focus:outline-none focus:bg-[#252525] focus:border-[#c5a059] transition-all"
            disabled={isLoading}
          />

          <button
            id="send-chat-btn"
            type="submit"
            disabled={(!inputText.trim() && !attachedImage) || isLoading}
            className="p-2.5 bg-[#c5a059] hover:bg-[#b08b49] text-black font-semibold rounded-none shadow-md transition-all duration-200 shrink-0 disabled:opacity-40 disabled:hover:bg-[#c5a059] cursor-pointer"
          >
            <Send size={15} />
          </button>
        </form>
      </div>
    </div>
  );
}
