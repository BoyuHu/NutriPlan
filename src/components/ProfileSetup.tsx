import React, { useState } from "react";
import { motion } from "motion/react";
import { DietGoal } from "../types";
import { Check, Info, ArrowRight, Sparkles } from "lucide-react";

interface ProfileSetupProps {
  onGenerate: (profile: any) => void;
}

export function ProfileSetup({ onGenerate }: ProfileSetupProps) {
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem("nutri_profile");
    if (saved) return JSON.parse(saved);
    return {
      goals: [DietGoal.WELLNESS] as string[],
      staples: ["米饭", "粗粮杂粮"],
      proteins: ["白肉", "海鲜鱼类", "蛋类"],
      veggies: ["绿叶菜", "十字花科"],
      cooking: ["蒸煮", "炖汤"],
      shoppingFreq: "2-3次",
      cookingTime: "20-30分钟",
      planMode: "上班族备餐",
      budget: "适中",
      eatScenario: "家里吃 + 偶尔带饭",
      fridgeSpace: "普通冰箱",
      city: "",
      taboos: "",
      dislikes: "",
      likes: "",
      notes: ""
    };
  });

  const handleSaveAndGenerate = (p: any) => {
    localStorage.setItem("nutri_profile", JSON.stringify(p));
    onGenerate(p);
  };

  const goals = [
    { title: DietGoal.ANTI_INFLAMMATORY, desc: "减少慢性炎症", emoji: "🔥" },
    { title: DietGoal.MUSCLE_GAIN, desc: "优质蛋白为主", emoji: "💪" },
    { title: DietGoal.RECOVERY, desc: "术后易消化", emoji: "🩺" },
    { title: DietGoal.WELLNESS, desc: "均衡日常平衡", emoji: "🧘" },
    { title: DietGoal.ENERGY, desc: "丰富B族维生素", emoji: "⚡" },
  ];

  const categories = [
    {
      label: "蛋白质来源 (多选)",
      key: "proteins",
      options: ["红肉", "白肉", "海鲜鱼类", "蛋类", "豆制品", "奶制品"],
    },
    {
      label: "主食偏好 (多选)",
      key: "staples",
      options: ["米饭", "面食", "粗粮杂粮", "薯类玉米", "低碳水"],
    },
    {
      label: "蔬菜种类 (多选)",
      key: "veggies",
      options: ["绿叶菜", "根茎类", "瓜果类", "菌菇类", "十字花科"],
    },
    {
      label: "烹饪方式 (多选)",
      key: "cooking",
      options: ["煎炸", "爆炒", "蒸煮", "炖汤/一锅出", "烘烤", "凉拌"],
    },
  ];

  const toggleOption = (key: string, value: string) => {
    setProfile((prev: any) => {
      const current = prev[key];
      if (current.includes(value)) {
        return { ...prev, [key]: current.filter((v: string) => v !== value) };
      }
      return { ...prev, [key]: [...current, value] };
    });
  };

  return (
    <div className="flex-1 overflow-visible md:overflow-y-auto md:pr-4 custom-scrollbar">
      <div className="space-y-6 md:space-y-10 pb-32 md:pb-20">
        {/* Step 1: Goals (Multi-select) */}
        <section>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-4">
            <h3 className="text-base md:text-lg font-serif font-bold text-natural-primary flex items-center gap-2">
              <span className="w-6 h-6 bg-natural-accent text-white rounded-full flex items-center justify-center text-xs font-sans">1</span>
              选择你的饮食目标 (可多选)
            </h3>
            <span className="text-[10px] text-natural-secondary bg-natural-border px-2 py-1 rounded">更精准的营养导向</span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            {goals.map((g) => (
              <button
                key={g.title}
                onClick={() => toggleOption("goals", g.title)}
                className={`p-3 md:p-4 rounded-3xl text-left transition-all border-2 min-h-[118px] ${
                  profile.goals.includes(g.title)
                    ? "border-natural-accent bg-white shadow-md"
                    : "border-transparent bg-white/50 hover:border-natural-border"
                }`}
              >
                <div className="flex justify-between items-start">
                    <span className="text-2xl mb-1 block">{g.emoji}</span>
                    {profile.goals.includes(g.title) && <div className="w-4 h-4 bg-natural-accent rounded-full flex items-center justify-center"><Check className="w-2.5 h-2.5 text-white" /></div>}
                </div>
                <p className="font-bold text-sm text-natural-primary">{g.title}</p>
                <p className="text-[10px] text-natural-secondary mt-1">{g.desc}</p>
              </button>
            ))}
          </div>
        </section>

        {/* Step 2: Location & Basic Bio */}
        <section className="bg-white/40 p-4 md:p-6 rounded-[28px] md:rounded-[32px] border border-natural-border">
          <div className="flex items-center gap-2 mb-6">
             <span className="w-6 h-6 bg-natural-primary text-white rounded-full flex items-center justify-center text-xs font-sans">2</span>
             <h3 className="text-lg font-serif font-bold text-natural-primary">基础信息与地理位置</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-natural-secondary uppercase tracking-wider">所在城市</label>
              <input 
                type="text" 
                placeholder="例如：成都、上海、昆明"
                value={profile.city}
                onChange={(e) => setProfile({...profile, city: e.target.value})}
                className="w-full bg-white border border-natural-border rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-natural-accent/20"
              />
              <p className="text-[10px] text-natural-secondary italic">系统将根据当地物产推荐食材</p>
            </div>
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-natural-secondary uppercase tracking-wider">买菜频率</label>
              <select 
                value={profile.shoppingFreq}
                onChange={(e) => setProfile({ ...profile, shoppingFreq: e.target.value })}
                className="w-full bg-white border border-natural-border rounded-2xl px-4 py-3 text-sm focus:outline-none"
              >
                <option>1次/周</option>
                <option>2-3次/周</option>
                <option>每天购买</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-natural-secondary uppercase tracking-wider">烹饪耗时偏好</label>
              <select 
                value={profile.cookingTime}
                onChange={(e) => setProfile({ ...profile, cookingTime: e.target.value })}
                className="w-full bg-white border border-natural-border rounded-2xl px-4 py-3 text-sm focus:outline-none"
              >
                <option>10分钟快手</option>
                <option>20-30分钟</option>
                <option>40分钟以上精耕细作</option>
              </select>
            </div>
          </div>
        </section>

        <section className="bg-white/60 p-4 md:p-6 rounded-[28px] md:rounded-[32px] border border-natural-border">
          <div className="flex items-center gap-2 mb-6">
             <span className="w-6 h-6 bg-natural-accent text-white rounded-full flex items-center justify-center text-xs font-sans">3</span>
             <h3 className="text-lg font-serif font-bold text-natural-primary">计划边界确认</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[
              { label: "使用场景", key: "planMode", options: ["上班族备餐", "轻松家常", "健身训练周"] },
              { label: "每周预算", key: "budget", options: ["节省", "适中", "高品质"] },
              { label: "用餐方式", key: "eatScenario", options: ["家里吃 + 偶尔带饭", "主要带饭", "多人共享"] },
              { label: "储存条件", key: "fridgeSpace", options: ["普通冰箱", "空间有限", "可冷冻备餐"] },
            ].map((field) => (
              <div className="space-y-2" key={field.key}>
                <label className="text-[11px] font-bold text-natural-secondary uppercase tracking-wider">{field.label}</label>
                <select
                  value={(profile as any)[field.key]}
                  onChange={(e) => setProfile({ ...profile, [field.key]: e.target.value })}
                  className="w-full bg-white border border-natural-border rounded-2xl px-4 py-3 text-sm focus:outline-none"
                >
                  {field.options.map((option) => <option key={option}>{option}</option>)}
                </select>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[11px] text-natural-secondary leading-relaxed">
            这一步会影响菜谱重复度、采购批次和食材选择。涉及疾病、术后恢复或严重过敏时，请以医生或注册营养师建议为准。
          </p>
        </section>

        {/* Step 4: Food Preferences */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
            {categories.map((cat) => (
                <section key={cat.label} className="bg-white/30 p-4 md:p-6 rounded-[28px] md:rounded-[32px] border border-dotted border-natural-border">
                    <h3 className="text-md font-serif font-bold text-natural-primary mb-4">{cat.label}</h3>
                    <div className="flex flex-wrap gap-2">
                        {cat.options.map((opt) => (
                        <button
                            key={opt}
                            onClick={() => toggleOption(cat.key, opt)}
                            className={`px-4 py-2.5 rounded-2xl text-xs transition-all border ${
                                (profile as any)[cat.key].includes(opt)
                                    ? "bg-natural-accent text-white border-natural-accent shadow-sm"
                                    : "bg-white text-natural-secondary border-natural-border hover:border-natural-accent/40 shadow-sm"
                            }`}
                        >
                            {opt}
                        </button>
                        ))}
                    </div>
                </section>
            ))}
        </div>

        {/* Step 5: Special Instructions */}
        <section className="bg-natural-primary text-white p-5 md:p-8 rounded-[30px] md:rounded-[40px] shadow-xl">
            <h3 className="text-xl font-serif mb-6 flex items-center gap-3">
                <Info className="w-5 h-5 text-natural-muted" />
                个性化黑白名单与备注
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                    <div>
                        <label className="text-[10px] uppercase font-bold text-white/50 mb-2 block">绝对不吃的食物 (忌口/过敏)</label>
                        <textarea 
                            rows={2}
                            placeholder="如：香菜、花生过敏、不吃辣..."
                            value={profile.taboos}
                            onChange={(e) => setProfile({...profile, taboos: e.target.value})}
                            className="w-full bg-white/10 border border-white/20 rounded-2xl px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-white/20 placeholder:text-white/30"
                        />
                    </div>
                    <div>
                        <label className="text-[10px] uppercase font-bold text-white/50 mb-2 block">不太喜欢但可以接受</label>
                        <textarea 
                            rows={2}
                            placeholder="如：胡萝卜、西蓝花..."
                            value={profile.dislikes}
                            onChange={(e) => setProfile({...profile, dislikes: e.target.value})}
                            className="w-full bg-white/10 border border-white/20 rounded-2xl px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-white/20 placeholder:text-white/30"
                        />
                    </div>
                </div>
                <div className="space-y-4">
                    <div>
                        <label className="text-[10px] uppercase font-bold text-white/50 mb-2 block">特别喜欢的食物 (重点推荐)</label>
                        <textarea 
                            rows={2}
                            placeholder="如：虾仁、牛排、燕麦..."
                            value={profile.likes}
                            onChange={(e) => setProfile({...profile, likes: e.target.value})}
                            className="w-full bg-white/10 border border-white/20 rounded-2xl px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-white/20 placeholder:text-white/30"
                        />
                    </div>
                    <div>
                        <label className="text-[10px] uppercase font-bold text-white/50 mb-2 block">其他补充说明</label>
                        <textarea 
                            rows={2}
                            placeholder="如：最近胃不太舒服、或者是希望全家一起吃..."
                            value={profile.notes}
                            onChange={(e) => setProfile({...profile, notes: e.target.value})}
                            className="w-full bg-white/10 border border-white/20 rounded-2xl px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-white/20 placeholder:text-white/30"
                        />
                    </div>
                </div>
            </div>
        </section>

        {/* Action Bar */}
        <div className="sticky bottom-24 md:bottom-0 bg-natural-bg/90 backdrop-blur-md py-4 md:py-6 flex justify-center border-t border-natural-border/30">
            <button
                onClick={() => handleSaveAndGenerate(profile)}
                className="w-full md:w-auto bg-natural-accent text-white px-6 md:px-12 py-4 md:py-5 rounded-[26px] md:rounded-[32px] font-bold flex items-center justify-center gap-3 md:gap-4 shadow-2xl hover:shadow-natural-accent/20 transition-all md:hover:scale-105 active:scale-95 group text-sm md:text-base"
            >
                <Sparkles className="w-5 h-5 text-natural-muted" />
                生成我的专属营养周计划
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
        </div>
      </div>
    </div>
  );
}
