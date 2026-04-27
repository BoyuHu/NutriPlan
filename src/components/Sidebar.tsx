import React, { useEffect, useRef, useState } from "react";
import { Home, ShoppingBag, User, Image as ImageIcon } from "lucide-react";
import { Avatar, AVATARS } from "./Avatar";

interface SidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  avatar?: string;
  onAvatarChange?: (avatar: string) => void;
}

export function Sidebar({ activeView, onViewChange, avatar, onAvatarChange }: SidebarProps) {
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showAvatarPicker) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!pickerRef.current?.contains(event.target as Node)) {
        setShowAvatarPicker(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [showAvatarPicker]);

  return (
    <nav className="hidden md:flex w-20 bg-natural-primary flex-col items-center py-8 text-white/70 relative z-50">
      {/* Top Brand Logo */}
      <div className="mb-12 flex flex-col items-center gap-1 group cursor-pointer" onClick={() => onViewChange("dashboard")}>
        <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center shadow-lg group-hover:rotate-12 transition-transform relative overflow-hidden">
            <span className="text-2xl z-10 font-serif">🍙</span>
            <div className="absolute inset-0 bg-natural-accent/20 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
        <span className="text-[7px] font-black tracking-[0.3em] uppercase text-natural-accent/60 group-hover:text-natural-accent transition-colors">Nurture</span>
      </div>

      <div className="flex flex-col gap-6">
        <button
          onClick={() => onViewChange("dashboard")}
          className={`p-3.5 rounded-[22px] transition-all relative group ${
            activeView === "dashboard" ? "bg-natural-accent text-white shadow-xl shadow-natural-accent/30 scale-110" : "hover:bg-white/5 text-white/20"
          }`}
        >
          <Home className="w-5 h-5" />
          <div className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 transition-opacity">✨</div>
        </button>
        <button
          onClick={() => onViewChange("shopping")}
          className={`p-3.5 rounded-[22px] transition-all relative group ${
            activeView === "shopping" ? "bg-natural-accent text-white shadow-xl shadow-natural-accent/30 scale-110" : "hover:bg-white/5 text-white/20"
          }`}
        >
          <ShoppingBag className="w-5 h-5" />
          <div className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 transition-opacity">🥕</div>
        </button>
        <button
          onClick={() => onViewChange("onboarding")}
          className={`p-3.5 rounded-[22px] transition-all relative group ${
            activeView === "onboarding" ? "bg-natural-accent text-white shadow-xl shadow-natural-accent/30 scale-110" : "hover:bg-white/5 text-white/20"
          }`}
        >
          <User className="w-5 h-5" />
          <div className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 transition-opacity">👒</div>
        </button>
      </div>

      <div className="mt-auto flex flex-col gap-8 items-center pb-4">
        {/* Manga Decoration Sprout */}
        <div className="relative group cursor-pointer flex flex-col items-center">
            <div className="absolute -top-5 text-[9px] bg-white text-natural-primary px-2.5 py-1 rounded-full font-bold shadow-xl opacity-0 group-hover:opacity-100 transition-all scale-75 group-hover:scale-100 -translate-y-1 whitespace-nowrap z-50">
                元气满满！
                <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[4px] border-t-white"></div>
            </div>
            <div className="w-10 h-10 bg-white/5 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-white/20 transition-all group-hover:rotate-12">
                <span className="text-xl">🍃</span>
            </div>
        </div>

        {/* User Avatar Picker */}
        <div className="relative" ref={pickerRef}>
            <button 
                onClick={() => setShowAvatarPicker(!showAvatarPicker)}
                aria-label="选择头像"
                data-testid="avatar-picker-trigger"
                className={`w-12 h-12 border-2 rounded-[24px] flex items-center justify-center overflow-hidden transition-all relative group active:scale-95 ${
                    showAvatarPicker ? "border-natural-accent shadow-[0_0_25px_rgba(231,111,81,0.4)]" : "border-white/20 hover:border-white/50 shadow-xl"
                }`}
            >
                <Avatar id={avatar} />
                <div className="absolute inset-0 bg-natural-accent/10 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <ImageIcon className="w-4 h-4 text-white hover:scale-125 transition-transform" />
                </div>
            </button>

            {showAvatarPicker && (
                <div className="absolute bottom-0 left-full ml-5 bg-white rounded-[32px] shadow-[0_30px_70px_rgba(42,56,47,0.3)] p-6 border border-natural-border flex flex-col gap-5 min-w-[220px] animate-in fade-in slide-in-from-left-6 duration-300 z-[100]">
                    <div className="flex items-center justify-between px-1">
                         <div className="flex flex-col">
                            <p className="text-[10px] font-black text-natural-primary/60 uppercase tracking-[0.2em] transform -translate-y-1">Profile Avatar</p>
                            <h4 className="text-sm font-serif font-bold text-natural-primary">选一只真实宠物头像</h4>
                         </div>
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                        {AVATARS.map(item => (
                            <button 
                                key={item.id}
                                onClick={() => {
                                    onAvatarChange?.(item.id);
                                    setShowAvatarPicker(false);
                                }}
                                className={`w-10 h-10 rounded-2xl overflow-hidden hover:scale-110 active:scale-90 transition-all border-2 shadow-sm group/item flex items-center justify-center ${
                                    avatar === item.id ? "border-natural-accent" : "border-natural-bg hover:border-natural-accent"
                                }`}
                                aria-label={`选择${item.label}`}
                                title={item.label}
                            >
                                <Avatar id={item.id} />
                            </button>
                        ))}
                    </div>
                    <div className="h-px bg-natural-bg/50 mt-1" />
                    <p className="text-[9px] text-center text-natural-secondary font-medium italic opacity-70">来自参考图里的猫猫狗狗</p>
                </div>
            )}
        </div>
      </div>
    </nav>
  );
}
