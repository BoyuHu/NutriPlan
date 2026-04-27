/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum DietGoal {
  ANTI_INFLAMMATORY = "抗炎饮食",
  MUSCLE_GAIN = "增肌饮食",
  RECOVERY = "术后康复",
  WELLNESS = "日常养生",
  ENERGY = "提升精力",
}

export interface Meal {
  name: string;
  ingredients: string;
  instructions: string[];
  prepTime: string;
  emoji: string;
}

export interface DailyPlan {
  day: string;
  breakfast: Meal;
  lunch: Meal;
  dinner: Meal;
}

export interface ShoppingItem {
  id: string;
  name: string;
  category: "蛋白质" | "蔬菜类" | "主食" | "调理补充" | "其他";
  bought: boolean;
}

export interface ShoppingList {
  firstTrip: ShoppingItem[];
  secondTrip: ShoppingItem[];
}

export interface WeeklyPlan {
  title: string;
  dietGoal: string;
  diversityCount: number;
  city?: string;
  meals: DailyPlan[];
  shoppingList: ShoppingList;
  feedbackHistory?: string[]; // AI memories
}

export interface ChatMessage {
  role: "user" | "model";
  content: string;
}

export interface UserProfile {
  goals: string[];
  city: string;
  staples: string[];
  proteins: string[];
  veggies: string[];
  cooking: string[];
  shoppingFreq: string;
  cookingTime: string;
  planMode?: string;
  budget?: string;
  eatScenario?: string;
  fridgeSpace?: string;
  avatar?: string;
  taboos?: string;
  dislikes?: string;
  likes?: string;
  notes?: string;
}
