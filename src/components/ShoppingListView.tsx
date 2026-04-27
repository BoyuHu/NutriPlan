import React, { useState } from "react";
import { ShoppingList, ShoppingItem } from "../types";
import { CheckCircle2, Printer, ShoppingCart } from "lucide-react";

interface ShoppingListViewProps {
  list: ShoppingList;
  className?: string;
}

export function ShoppingListView({ list, className = "" }: ShoppingListViewProps) {
  const [boughtItems, setBoughtItems] = useState<Set<string>>(new Set());

  const toggleItem = (id: string) => {
    const newBought = new Set(boughtItems);
    if (newBought.has(id)) newBought.delete(id);
    else newBought.add(id);
    setBoughtItems(newBought);
  };

  return (
    <div className={`p-4 md:p-8 bg-white/80 backdrop-blur-md rounded-[28px] md:rounded-[48px] shadow-2xl shadow-natural-primary/5 border border-white h-full flex flex-col ${className}`}>
      <div className="flex justify-between items-center mb-6 md:mb-10 gap-3">
        <div className="flex flex-col gap-1">
            <p className="text-[10px] text-natural-accent font-black uppercase tracking-[0.3em]">Smart Shopping</p>
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-natural-primary">
              采购清单
            </h2>
        </div>
        <button 
          onClick={() => window.print()}
          className="p-3 md:p-4 bg-natural-primary text-white hover:bg-natural-accent rounded-[18px] md:rounded-[20px] transition-all shadow-lg group flex items-center gap-2"
          title="打印清单"
        >
          <Printer className="w-4 h-4 group-hover:rotate-12 transition-transform" />
          <span className="hidden sm:inline text-xs font-bold">保存 PDF</span>
        </button>
      </div>
      
      <div className="flex-1 overflow-visible md:overflow-y-auto md:pr-6 custom-scrollbar">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
          <section className="space-y-5 md:space-y-8">
            <div className="flex items-center justify-between pb-4 border-b-2 border-natural-bg">
               <div className="flex items-center gap-3">
                    <span className="w-8 h-8 bg-natural-accent text-white rounded-xl flex items-center justify-center text-xs font-black shadow-lg shadow-natural-accent/30">1</span>
                    <h3 className="text-xs md:text-sm font-black text-natural-primary uppercase tracking-[0.1em]">初始大采购 (周一)</h3>
               </div>
               <span className="text-[10px] text-natural-secondary font-bold px-2 py-1 bg-natural-bg rounded-lg">建议量: {list.firstTrip.length}项</span>
            </div>
            <div className="grid grid-cols-1 gap-4">
              <ShoppingGroup items={list.firstTrip} boughtItems={boughtItems} onToggle={toggleItem} />
            </div>
          </section>

          <section className="space-y-5 md:space-y-8">
            <div className="flex items-center justify-between pb-4 border-b-2 border-natural-bg">
               <div className="flex items-center gap-3">
                    <span className="w-8 h-8 bg-natural-primary text-white rounded-xl flex items-center justify-center text-xs font-black shadow-lg shadow-natural-primary/30">2</span>
                    <h3 className="text-xs md:text-sm font-black text-natural-primary uppercase tracking-[0.1em]">新鲜补给 (周四)</h3>
               </div>
               <span className="text-[10px] text-natural-secondary font-bold px-2 py-1 bg-natural-bg rounded-lg">建议量: {list.secondTrip.length}项</span>
            </div>
            <div className="grid grid-cols-1 gap-4">
              <ShoppingGroup items={list.secondTrip} boughtItems={boughtItems} onToggle={toggleItem} />
            </div>
          </section>
        </div>

        {(!list.firstTrip.length && !list.secondTrip.length) && (
            <div className="flex flex-col items-center justify-center py-20 opacity-20">
                <ShoppingCart className="w-20 h-20 mb-4" />
                <p className="font-serif italic text-lg">快去生成你的食谱吧</p>
            </div>
        )}
      </div>
    </div>
  );
}

function ShoppingGroup({ items, boughtItems, onToggle }: { items: ShoppingItem[], boughtItems: Set<string>, onToggle: (id: string) => void }) {
  const categories = Array.from(new Set(items.map(i => i.category)));

  return (
    <div className="space-y-6">
      {categories.map(cat => (
        <div key={cat} className="space-y-3">
          <p className="text-[10px] bg-natural-bg/50 px-3 py-1 rounded-full w-fit uppercase font-bold text-natural-secondary tracking-widest">{cat}</p>
          <div className="space-y-1">
            {items.filter(i => i.category === cat).map(item => (
              <button
                key={item.id}
                onClick={() => onToggle(item.id)}
                className={`flex items-center gap-3 p-2.5 rounded-2xl w-full text-left transition-all group ${
                  boughtItems.has(item.id) ? "bg-natural-bg/30 text-natural-secondary" : "hover:bg-natural-bg"
                }`}
              >
                <div className="flex-shrink-0">
                  {boughtItems.has(item.id) ? (
                    <div className="w-5 h-5 rounded-full bg-natural-accent flex items-center justify-center">
                      <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                    </div>
                  ) : (
                    <div className="w-5 h-5 rounded-full border-2 border-natural-border group-hover:border-natural-accent transition-colors" />
                  )}
                </div>
                <span className={`text-xs font-medium ${boughtItems.has(item.id) ? "line-through opacity-50" : "text-natural-primary"}`}>
                  {item.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
