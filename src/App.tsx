import { useEffect, useState } from "react";
import { Sidebar } from "./components/Sidebar";
import { ProfileSetup } from "./components/ProfileSetup";
import { DashboardView } from "./components/DashboardView";
import { ShoppingListView } from "./components/ShoppingListView";
import { WeeklyPlan, UserProfile } from "./types";
import { generateWeeklyPlan } from "./services/gemini";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2, Copy, Home, Share2, ShoppingBag, Sparkles, User } from "lucide-react";
import { Avatar } from "./components/Avatar";

const SHARE_PREFIX = "#nutriplan=";

function encodeShareState(data: { profile: UserProfile; plan: WeeklyPlan }) {
  const json = JSON.stringify(data);
  return window.btoa(unescape(encodeURIComponent(json)));
}

function decodeShareState(value: string): { profile: UserProfile; plan: WeeklyPlan } | null {
  try {
    return JSON.parse(decodeURIComponent(escape(window.atob(value))));
  } catch {
    return null;
  }
}

function readSharedState() {
  if (!window.location.hash.startsWith(SHARE_PREFIX)) return null;
  return decodeShareState(window.location.hash.slice(SHARE_PREFIX.length));
}

export default function App() {
  const [sharedState] = useState(() => readSharedState());
  const [activeView, setActiveView] = useState(sharedState?.plan ? "dashboard" : "onboarding");
  const [isGenerating, setIsGenerating] = useState(false);
  const [plan, setPlan] = useState<WeeklyPlan | null>(() => {
    if (sharedState?.plan) return sharedState.plan;
    const saved = localStorage.getItem("nutri_plan");
    return saved ? JSON.parse(saved) : null;
  });
  const [activeDayIndex, setActiveDayIndex] = useState(0);
  const [showStatus, setShowStatus] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(() => {
    if (sharedState?.profile) return sharedState.profile;
    const saved = localStorage.getItem("nutri_profile");
    if (!saved) return { 
        name: "", gender: "other", age: "", goals: [], 
        avatar: "pet-1-tabby-cat" 
    } as any;
    return JSON.parse(saved);
  });
  const [showButlerInput, setShowButlerInput] = useState(false);
  const [butlerText, setButlerText] = useState("");
  const [showSharePanel, setShowSharePanel] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [shareCopied, setShareCopied] = useState(false);

  useEffect(() => {
    if (!sharedState) return;
    localStorage.setItem("nutri_profile", JSON.stringify(sharedState.profile));
    localStorage.setItem("nutri_plan", JSON.stringify(sharedState.plan));
  }, [sharedState]);

  // Helper to render current avatar
  const renderActiveAvatar = (size: string = "w-full h-full") => {
    return (
      <div className={`${size} flex items-center justify-center transition-all overflow-hidden ring-1 ring-black/5`}>
        <Avatar id={profile?.avatar} />
      </div>
    );
  };

  const handleShare = async () => {
    if (!plan || !profile) return;
    const nextUrl = `${window.location.origin}${window.location.pathname}${SHARE_PREFIX}${encodeShareState({ profile, plan })}`;
    setShareUrl(nextUrl);
    setShowSharePanel(true);
    setShareCopied(false);
    try {
      await navigator.clipboard.writeText(nextUrl);
      setShareCopied(true);
    } catch {
      setShareCopied(false);
    }
  };

  const handleGenerateFromProfile = async (userProfile: UserProfile, feedbackText?: string) => {
    setIsGenerating(true);
    // Merge existing profile (like avatar) with new setup data
    const mergedProfile = { ...profile, ...userProfile };
    setProfile(mergedProfile);
    localStorage.setItem("nutri_profile", JSON.stringify(mergedProfile));
    
    if (feedbackText) {
        setShowStatus(`正在根据反馈“${feedbackText}”调整方案...`);
    } else {
        setShowStatus("正在为您定制营养方案...");
    }
    
    try {
      const result = await generateWeeklyPlan(mergedProfile, feedbackText, plan?.feedbackHistory || []);
      setPlan(result);
      localStorage.setItem("nutri_plan", JSON.stringify(result));
      setActiveView("dashboard");
    } catch (error) {
      console.error("Plan Generation Error:", error);
      alert("管家暂时没捕捉到您的意思，请稍微修改描述后再试一次～");
    } finally {
      setIsGenerating(false);
      setShowStatus(null);
    }
  };

  const handleFeedbackUpdate = async (feedback: string) => {
    if (!plan || !profile) return;
    
    setIsGenerating(true);
    setShowStatus("正在根据反馈调整食谱...");
    
    // Maintain a history of memories for the AI
    const updatedFeedbackHistory = [...(plan.feedbackHistory || []), feedback];
    const memoryContext = updatedFeedbackHistory.length > 0 
      ? `\n这是你之前的记忆（用户曾经提过的要求）：\n${updatedFeedbackHistory.map((f, i) => `${i+1}. ${f}`).join("\n")}`
      : "";

    try {
      const updatedPlan = await generateWeeklyPlan(profile, `${feedback}\n${memoryContext}`, updatedFeedbackHistory);
      const newPlan = { ...updatedPlan, feedbackHistory: updatedFeedbackHistory };
      setPlan(newPlan);
      localStorage.setItem("nutri_plan", JSON.stringify(newPlan));
      setShowStatus(null);
    } catch (error) {
      console.error("Feedback update error:", error);
      alert("调整计划时出错。这可能是由于反馈内容过于复杂导致 AI 解析失败。");
      setShowStatus(null);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAvatarChange = (avatar: string) => {
    if (!profile) return;
    const newProfile = { ...profile, avatar };
    setProfile(newProfile);
    localStorage.setItem("nutri_profile", JSON.stringify(newProfile));
  };

  return (
    <div className="flex flex-col md:flex-row bg-natural-bg text-natural-text min-h-dvh md:h-screen w-full overflow-y-auto md:overflow-hidden font-sans">
      <Sidebar 
        activeView={activeView} 
        onViewChange={setActiveView} 
        avatar={profile?.avatar}
        onAvatarChange={handleAvatarChange}
      />

      <main className="flex-1 px-4 pt-4 pb-32 md:p-8 flex flex-col gap-4 md:gap-6 overflow-visible md:overflow-hidden relative">
        <header className="md:hidden flex items-center justify-between gap-3">
          <button
            onClick={() => setActiveView(plan ? "dashboard" : "onboarding")}
            className="w-12 h-12 rounded-2xl bg-natural-primary text-white flex items-center justify-center shadow-sm"
            aria-label="返回首页"
          >
            <span className="text-2xl">🍙</span>
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] uppercase tracking-[0.24em] text-natural-secondary font-black">NutriButler</p>
            <h1 className="font-serif text-xl font-bold text-natural-primary leading-tight truncate">元气管家</h1>
          </div>
          <button
            onClick={() => setShowButlerInput(true)}
            className="w-12 h-12 rounded-2xl overflow-hidden border border-natural-border bg-white shadow-sm"
            aria-label="打开管家反馈"
          >
            {renderActiveAvatar()}
          </button>
        </header>

        <AnimatePresence mode="wait">
          {activeView === "onboarding" ? (
            <motion.div
              key="onboarding"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex-1 flex flex-col min-h-0"
            >
              <div className="mb-5 md:mb-8 flex flex-col md:flex-row md:justify-between md:items-center gap-3">
                <div>
                  <h1 className="text-3xl md:text-4xl font-serif font-bold text-natural-primary">营养定制面板</h1>
                  <p className="text-natural-secondary text-sm">简单勾选，即可生成符合你生活习惯的专业食谱。</p>
                </div>
                <div className="w-fit flex items-center gap-2 bg-white/50 px-4 py-2 rounded-2xl border border-natural-border shadow-sm">
                  <Sparkles className="w-4 h-4 text-natural-accent animate-pulse" />
                  <span className="text-xs font-semibold text-natural-accent">5秒内极速生成</span>
                </div>
              </div>
              
              <ProfileSetup onGenerate={handleGenerateFromProfile} />
            </motion.div>
          ) : activeView === "shopping" && plan ? (
            <motion.div
              key="shopping"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 flex flex-col min-h-0"
            >
              <ShoppingListView list={plan.shoppingList} />
            </motion.div>
          ) : plan ? (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex-1 flex flex-col xl:flex-row gap-6 min-h-0"
            >
              <DashboardView
                plan={plan}
                activeDayIndex={activeDayIndex}
                onDayChange={setActiveDayIndex}
                onFeedback={handleFeedbackUpdate}
                isUpdating={isGenerating}
              />
              <ShoppingListView list={plan.shoppingList} className="w-80 hidden xl:flex shadow-xl" />
            </motion.div>
          ) : (
            <div className="flex-1 flex items-center justify-center flex-col gap-4">
               <div className="w-20 h-20 bg-natural-muted rounded-full flex items-center justify-center text-4xl grayscale opacity-50">🥣</div>
               <p className="text-natural-secondary font-medium">请先完成配置面板以生成你的专属计划</p>
               <button 
                onClick={() => setActiveView("onboarding")}
                className="px-6 py-2 bg-natural-accent text-white rounded-full text-sm font-bold shadow-lg"
               >
                开始配置
               </button>
            </div>
          )}
        </AnimatePresence>

        {isGenerating && showStatus && (
          <div className="absolute inset-0 bg-natural-bg/90 backdrop-blur-xl flex items-center justify-center z-50">
            <div className="flex flex-col items-center gap-8 max-w-sm text-center">
              <div className="relative">
                <div className="w-24 h-24 bg-natural-accent rounded-full flex items-center justify-center text-white shadow-2xl overflow-hidden border-4 border-white/20">
                  {renderActiveAvatar()}
                </div>
                <div className="absolute inset-0 w-24 h-24 bg-natural-accent rounded-full animate-ping opacity-20"></div>
              </div>
              <div className="space-y-3">
                <h2 className="text-2xl font-serif font-bold text-natural-primary">{showStatus}</h2>
                <p className="text-sm text-natural-secondary leading-relaxed px-10">
                   我们正在为您挑选最应季的食材，并根据您的偏好编排烹饪次序...
                </p>
                <div className="flex justify-center gap-1.5">
                    {[0, 1, 2].map(i => (
                        <motion.div 
                            key={i}
                            animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }} 
                            transition={{ repeat: Infinity, duration: 1, delay: i * 0.3 }}
                            className="w-2.5 h-2.5 bg-natural-accent rounded-full"
                        />
                    ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Butler Refinement Modal */}
        {showButlerInput && (
          <div className="fixed inset-0 bg-natural-primary/40 backdrop-blur-md flex items-center justify-center z-[100] px-4">
             <motion.div 
               initial={{ opacity: 0, scale: 0.9, y: 20 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               className="bg-white rounded-[40px] shadow-[0_40px_100px_rgba(42,56,47,0.3)] p-8 max-w-md w-full border border-natural-border relative overflow-hidden"
             >
                <div className="absolute top-0 right-0 w-32 h-32 bg-natural-accent/5 rounded-bl-full -z-10" />
                <div className="flex items-center gap-4 mb-6">
                    <div className="w-14 h-14 bg-natural-accent/10 rounded-2xl flex items-center justify-center">
                        {renderActiveAvatar("w-10 h-10 rounded-xl")}
                    </div>
                    <div>
                        <h3 className="font-serif font-bold text-natural-primary text-xl">微调您的计划</h3>
                        <p className="text-xs text-natural-secondary italic">“有什么需要我帮您调整的吗？”</p>
                    </div>
                </div>
                
                <textarea 
                  className="w-full h-32 bg-natural-bg rounded-3xl p-5 text-sm text-natural-primary placeholder:text-natural-secondary/50 focus:outline-none focus:ring-2 focus:ring-natural-accent border border-natural-border transition-all resize-none"
                  placeholder="例如：我不喜欢吃西蓝花，能把明天的午餐换掉吗？或者我想增加蛋白质摄入..."
                  value={butlerText}
                  onChange={(e) => setButlerText(e.target.value)}
                />

                <div className="flex gap-3 mt-6">
                    <button 
                        onClick={() => setShowButlerInput(false)}
                        className="flex-1 py-4 rounded-2xl text-xs font-black uppercase tracking-widest text-natural-secondary bg-natural-bg hover:bg-natural-primary/5 transition-all"
                    >
                        下次再说
                    </button>
                    <button 
                        onClick={() => {
                            if (butlerText.trim()) {
                                handleGenerateFromProfile(profile!, butlerText.trim());
                                setButlerText("");
                                setShowButlerInput(false);
                            }
                        }}
                        className="flex-[2] py-4 rounded-2xl text-xs font-black uppercase tracking-widest text-white bg-natural-primary shadow-xl shadow-natural-primary/20 hover:scale-105 active:scale-95 transition-all"
                    >
                        确认调整
                    </button>
                </div>
             </motion.div>
          </div>
        )}

        <footer 
          className={`hidden md:flex bg-white/95 backdrop-blur-md border border-white/50 rounded-[40px] p-6 items-center justify-between mt-auto transition-all shadow-[0_20px_60px_rgba(42,56,47,0.08)]`}
        >
          <div className="flex items-center gap-6">
            <div 
              onClick={() => setShowButlerInput(true)}
              className="relative cursor-pointer group active:scale-95 transition-all"
            >
                <motion.div 
                    animate={{ y: [0, -4, 0], scale: [1, 1.1, 1] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                    className="absolute -top-3 -right-3 px-2 py-1 bg-natural-accent text-white rounded-xl border border-white flex items-center justify-center text-[8px] font-black z-10 shadow-lg tracking-tighter"
                >
                    TALK
                </motion.div>
                <div className="w-16 h-16 bg-white rounded-[24px] flex items-center justify-center shadow-lg border border-natural-border/30 overflow-hidden group-hover:border-natural-accent transition-all group-hover:rotate-3">
                    {renderActiveAvatar()}
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white shadow-sm animate-pulse" />
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-natural-accent rounded-full" />
                <p className="text-xs text-natural-primary font-black uppercase tracking-[0.25em]">
                    {activeView === "dashboard" ? "管家在线 · 正在听取您的意见" : "元气管家"}
                </p>
              </div>
              <p className="text-[11px] text-natural-secondary font-medium leading-relaxed opacity-90 max-w-[450px] italic">
                 {plan 
                   ? "“点击我的头像随时调整计划。如果不喜欢某样菜，或者想加点蛋白质，尽管开口～”"
                   : "“初次见面！我是您的元气管家，请先完成档案配置开启您的健康旅程。”"}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
              {plan && (
                <button
                  onClick={handleShare}
                  data-testid="share-plan-button"
                  className="px-5 py-4 rounded-2xl bg-natural-primary text-white text-xs font-black uppercase tracking-widest flex items-center gap-2 shadow-lg hover:bg-natural-accent transition-all active:scale-95"
                >
                  <Share2 className="w-4 h-4" />
                  分享计划
                </button>
              )}
          </div>
        </footer>

        <div className="md:hidden fixed left-4 right-4 bottom-24 z-40 flex gap-3">
          <button
            onClick={() => setShowButlerInput(true)}
            className="flex-1 h-14 rounded-2xl bg-white/95 border border-white shadow-xl flex items-center gap-3 px-3 text-left"
          >
            <div className="w-10 h-10 rounded-xl overflow-hidden border border-natural-border">{renderActiveAvatar()}</div>
            <div className="min-w-0">
              <p className="text-[10px] font-black tracking-[0.16em] text-natural-primary uppercase">TALK</p>
              <p className="text-[11px] text-natural-secondary truncate">反馈口味或调整计划</p>
            </div>
          </button>
          {plan && (
            <button
              onClick={handleShare}
              data-testid="mobile-share-plan-button"
              className="w-14 h-14 rounded-2xl bg-natural-primary text-white shadow-xl flex items-center justify-center"
              aria-label="分享计划"
            >
              <Share2 className="w-5 h-5" />
            </button>
          )}
        </div>

        <MobileNav activeView={activeView} onViewChange={setActiveView} hasPlan={Boolean(plan)} />

        {showSharePanel && (
          <div className="fixed inset-0 bg-natural-primary/40 backdrop-blur-md flex items-center justify-center z-[120] px-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="bg-white rounded-[32px] shadow-[0_40px_100px_rgba(42,56,47,0.28)] p-7 max-w-lg w-full border border-natural-border"
            >
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-inner">
                  {renderActiveAvatar()}
                </div>
                <div>
                  <h3 className="font-serif font-bold text-natural-primary text-xl">分享这份元气周计划</h3>
                  <p className="text-xs text-natural-secondary mt-1 leading-relaxed">
                    链接里包含当前档案和食谱。部署到公网域名后，朋友打开链接就能直接看到同一份计划。
                  </p>
                </div>
              </div>

              <div className="mt-6 bg-natural-bg border border-natural-border rounded-2xl p-4">
                <p className="text-[10px] uppercase tracking-widest text-natural-secondary font-bold mb-2">Share URL</p>
                <p className="text-xs text-natural-primary leading-relaxed break-all">{shareUrl}</p>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowSharePanel(false)}
                  className="flex-1 py-4 rounded-2xl text-xs font-black uppercase tracking-widest text-natural-secondary bg-natural-bg hover:bg-natural-primary/5 transition-all"
                >
                  关闭
                </button>
                <button
                  onClick={async () => {
                    await navigator.clipboard.writeText(shareUrl);
                    setShareCopied(true);
                  }}
                  className="flex-[1.4] py-4 rounded-2xl text-xs font-black uppercase tracking-widest text-white bg-natural-primary shadow-xl shadow-natural-primary/20 hover:bg-natural-accent transition-all flex items-center justify-center gap-2"
                >
                  {shareCopied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {shareCopied ? "已复制" : "复制链接"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </main>
    </div>
  );
}

function MobileNav({ activeView, onViewChange, hasPlan }: { activeView: string; onViewChange: (view: string) => void; hasPlan: boolean }) {
  const items = [
    { id: "dashboard", label: "计划", icon: Home, disabled: !hasPlan },
    { id: "shopping", label: "采购", icon: ShoppingBag, disabled: !hasPlan },
    { id: "onboarding", label: "档案", icon: User, disabled: false },
  ];

  return (
    <nav className="md:hidden fixed left-0 right-0 bottom-0 z-50 px-4 pb-[max(env(safe-area-inset-bottom),12px)] pt-3 bg-natural-bg/90 backdrop-blur-xl border-t border-natural-border/70">
      <div className="grid grid-cols-3 gap-2 bg-white rounded-[28px] p-2 shadow-[0_18px_50px_rgba(42,56,47,0.14)] border border-white">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              disabled={item.disabled}
              onClick={() => onViewChange(item.id)}
              className={`h-14 rounded-2xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition-all ${
                active ? "bg-natural-primary text-white shadow-md" : "text-natural-secondary disabled:opacity-35"
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
