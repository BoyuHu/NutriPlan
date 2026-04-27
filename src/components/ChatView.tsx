import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, Loader2, Sparkles } from "lucide-react";
import { ChatMessage } from "../types";
import { chatStep } from "../services/gemini";

interface ChatViewProps {
  history: ChatMessage[];
  onSendMessage: (message: string) => void;
  onGeneratePlan: () => void;
  isGenerating: boolean;
}

export function ChatView({ history, onSendMessage, onGeneratePlan, isGenerating }: ChatViewProps) {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [history]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isGenerating) {
      onSendMessage(input.trim());
      setInput("");
    }
  };

  // Check if history suggests generating
  const canGenerate = history.some(m => m.content.includes("可以开始生成计划") || m.content.includes("已收集完毕"));

  return (
    <div className="flex-1 flex flex-col h-full max-w-4xl mx-auto w-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence initial={false}>
          {history.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 shadow-sm ${
                  msg.role === "user"
                    ? "bg-natural-accent text-white rounded-tr-none"
                    : "bg-white border border-natural-border text-natural-text rounded-tl-none font-sans"
                }`}
              >
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.content}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-natural-border bg-white/50 backdrop-blur-sm sticky bottom-0">
        {canGenerate && !isGenerating && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-4 flex justify-center"
          >
            <button
              onClick={onGeneratePlan}
              className="bg-natural-accent text-white px-8 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg hover:shadow-xl transition-all active:scale-95"
            >
              <Sparkles className="w-5 h-5" />
              立即生成本周营养计划
            </button>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isGenerating}
            placeholder="输入你的回答..."
            className="flex-1 bg-white border border-natural-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-natural-accent/20 transition-all text-sm"
          />
          <button
            type="submit"
            disabled={!input.trim() || isGenerating}
            className="bg-natural-primary text-white p-3 rounded-xl hover:bg-natural-accent transition-colors disabled:opacity-50"
          >
            {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </form>
        <p className="text-[10px] text-natural-secondary mt-2 text-center">
          * 提示：回答完所有问题后，点击上方按钮生成计划
        </p>
      </div>
    </div>
  );
}
