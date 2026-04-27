import { WeeklyPlan } from "../types";
import { Clock, MapPin } from "lucide-react";
import { motion } from "motion/react";
import { useState, FormEvent } from "react";

interface DashboardViewProps {
  plan: WeeklyPlan;
  activeDayIndex: number;
  onDayChange: (index: number) => void;
  onFeedback: (feedback: string) => void;
  isUpdating: boolean;
}

export function DashboardView({ plan, activeDayIndex, onDayChange, onFeedback, isUpdating }: DashboardViewProps) {
  const currentDay = plan.meals[activeDayIndex];
  const [feedback, setFeedback] = useState("");

  const handleSubmitFeedback = (e: FormEvent) => {
    e.preventDefault();
    if (feedback.trim() && !isUpdating) {
      onFeedback(feedback);
      setFeedback("");
    }
  };

  return (
    <div className="flex-1 flex flex-col gap-4 md:gap-6 overflow-visible md:overflow-hidden">
      <header className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 mb-1 opacity-50">
             <MapPin className="w-3.5 h-3.5 text-natural-accent" />
             <span className="text-[9px] text-natural-accent font-bold uppercase tracking-[0.15em]">{plan.city || "本地适配"}</span>
          </div>
          <h1 className="text-xl md:text-2xl font-serif font-bold text-natural-primary leading-tight tracking-tight max-w-full md:max-w-[360px]">
             {plan.title}
          </h1>
        </div>
        <div className="grid grid-cols-2 md:flex md:items-center gap-3 md:gap-4 bg-white px-4 md:px-6 py-3 rounded-2xl shadow-sm border border-natural-border">
          <div className="md:text-right">
            <p className="text-[10px] uppercase tracking-widest text-natural-secondary font-bold">营养导向</p>
            <p className="text-natural-accent font-serif italic font-semibold text-sm md:text-base">{plan.dietGoal}</p>
          </div>
          <div className="hidden md:block h-8 w-px bg-natural-border"></div>
          <div className="flex flex-col">
            <p className="text-[10px] uppercase tracking-widest text-natural-secondary font-bold">食材多样性</p>
            <p className="text-natural-accent font-semibold">
              {plan.diversityCount} / 15 <span className="text-xs font-normal opacity-60">种</span>
            </p>
          </div>
        </div>
      </header>

      <div className="flex gap-2 md:gap-4 overflow-x-auto pb-2 scrollbar-none -mx-4 px-4 md:mx-0 md:px-0">
        {plan.meals.map((m, idx) => (
          <button
            key={m.day}
            onClick={() => onDayChange(idx)}
            className={`px-4 md:px-6 py-2 rounded-full whitespace-nowrap transition-all border text-sm ${
              activeDayIndex === idx
                ? "bg-natural-accent text-white border-natural-accent shadow-md"
                : "bg-white text-natural-secondary border-natural-border hover:bg-natural-bg"
            }`}
          >
            {m.day}
          </button>
        ))}
      </div>

      <div className="flex-1 min-h-0 flex flex-col gap-4">
        <div className="bg-white rounded-[28px] md:rounded-[32px] p-4 md:p-6 shadow-sm border border-natural-border flex-1 flex flex-col min-h-0 overflow-visible md:overflow-hidden">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-serif text-natural-primary font-bold">{currentDay.day} · 膳食方案</h2>
          </div>

          <div className="space-y-4 overflow-visible md:overflow-y-auto md:pr-2 custom-scrollbar flex-1">
            <MealCard meal={currentDay.breakfast} type="breakfast" />
            <MealCard meal={currentDay.lunch} type="lunch" />
            <MealCard meal={currentDay.dinner} type="dinner" />
          </div>
        </div>
      </div>
    </div>
  );
}

function MealCard({ meal, type }: { meal: any; type: "breakfast" | "lunch" | "dinner" }) {
  const config = {
    breakfast: { label: "早餐", emoji: "🌅", color: "border-natural-accent" },
    lunch: { label: "午餐", emoji: "🍽️", color: "border-natural-secondary" },
    dinner: { label: "晚餐", emoji: "🌙", color: "border-natural-muted text-natural-accent" },
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className={`bg-natural-card rounded-2xl p-4 md:p-5 border-l-4 ${config[type].color} flex flex-col sm:flex-row gap-4 md:gap-6`}
    >
      <div className="w-14 h-14 md:w-20 md:h-20 bg-natural-border rounded-2xl flex-shrink-0 flex items-center justify-center text-2xl md:text-3xl">
        {meal.emoji || config[type].emoji}
      </div>
      <div className="flex-1">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
          <h3 className="font-semibold text-natural-primary">
            {config[type].label}：{meal.name}
          </h3>
          <span className="text-[10px] text-natural-secondary bg-natural-border px-2 py-1 rounded flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {meal.prepTime}
          </span>
        </div>
        <p className="text-xs text-natural-secondary mt-1 italic">食材：{meal.ingredients}</p>
        
        <div className="mt-3 space-y-1">
          <p className="text-[10px] uppercase font-bold text-natural-secondary/60 tracking-wider">做法步骤</p>
          <ul className="text-xs text-natural-accent space-y-1">
            {meal.instructions.map((step: string, i: number) => (
              <li key={i} className="flex gap-2">
                <span className="opacity-50">{i + 1}.</span>
                {step}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}
