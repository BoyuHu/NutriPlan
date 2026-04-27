# NutriButler (元气管家) - Product Requirements Document (PRD)

## 1. Project Overview
**Project Name:** NutriButler (元气管家)  
**Version:** 2.0 (High Fidelity AI Integration)  
**Vision:** A Ghibli-aesthetic inspired AI nutritionist that transforms complex dietary science into a comforting, conversational ritual. NutriButler doesn't just generate recipes; it acts as a "Life Steward" that remembers your specific tastes, allergies, and seasonal environment to provide a stress-free nutrition journey.

---

## 2. Design Philosophy
### 2.1 The "Zen & Comfort" Aesthetic
- **Visual Style:** Heavily influenced by Studio Ghibli films (Totoro, Kiki's Delivery Service). Soft greens, creamy whites, and warm earthy tones.
- **Typography:** Modern Sans-serif for legibility, paired with Monospace accents for technical data.
- **Interaction:** Micro-animations (motion/react) for every state transition. Soft shadows and glassmorphism to reduce visual complexity.

### 2.2 Emotional Intelligence
The AI ("Butler") should not sound like a clinical calorie counter. The persona is:
- **Warm & Polite:** Uses phrases like "Your steward is ready," or "I've carefully selected this for your energy today."
- **Observant:** Notes seasonal changes (via the prompt) and adjusts ingredients accordingly.
- **Flexible:** Encourages the user to speak freely ("Too salty?", "More protein?") rather than forcing them through rigid dropdown menus.

---

## 3. Core Functional Modules

### 3.1 Advanced Onboarding & Profile Engine
Captures the multidimensional "Nutrition Soul" of the user.
- **Dietary Objectives:** Anti-inflammatory, Muscle Gain, Recovery, Wellness, Energy.
- **Food Identity:** 
    - Staples (Rice, Noodles, Whole Grains).
    - Proteins (Chicken, Seafood, Tofu, Legumes).
    - Veggies (Root veggies, leafy greens, mushrooms).
- **Physical Constraints:** Cooking time limits (15min, 30min, 60min) and Shopping frequency.
- **Personality:** Avatar selection (Ghibli-inspired illustrations).
- **Notes & Taboos:** Free-text input for allergies or specific dislikes.

### 3.2 AI Orchestration Engine (The "Butler" Logic)
The heart of the app is a recursive prompt that takes the User Profile + Feedback History to generate a structured `WeeklyPlan`.
- **System Role:** Professional Nutritionist + Ghibli Steward.
- **Input Context:** Profile data + Current Date (for seasonality) + User Feedback.
- **Output:** Strict JSON containing:
    - 7 days of daily plans (Breakfast, Lunch, Dinner).
    - Ingredients, instructions, and preparation time per meal.
    - Smart Shopping List (Split into batches, e.g., "First Trip" for fresh items, "Second Trip" for pantry/stables).

### 3.3 Dynamic Dashboard (The "Ritual" View)
- **Current Day Focus:** Displays the breakfast, lunch, and dinner cards for today.
- **Meal Cards:** Interactive expansion to show detailed cooking instructions and ingredients.
- **Progress Tracking:** High-level summary of "Variety Count" (how many different ingredients are in this week's plan).

### 3.4 Conversational Feedback Loop
A persistent "Butler Bar" at the bottom of the screen.
- **Action:** Clicking the Butler's avatar opens a natural language input.
- **Effect:** Submitting text (e.g., "I developed a cold, make it lighter") triggers an AI re-generation of the entire plan, maintaining consistency with previous preferences but shifting for the new requirement.

### 3.5 Smart Shopping Experience
- **Grouping:** Items grouped by category (Protein, Veggies, Staples, Spices).
- **Batching:** AI determines which items should be bought now (perishables) vs labels for the second trip.
- **Interactive:** Checklist functionality to track grocery progress.

---

## 4. Technical Architecture

### 4.1 Frontend Stack
- **Framework:** React 18+ (Vite).
- **Styling:** Tailwind CSS 4.0 (Modern utility-first).
- **Animations:** `motion/react` (Smooth fade-ins, staggered lists, spring-based meal cards).
- **State Management:** React `useState` + `useEffect` + `localStorage` for persistence without a backend requirement.

### 4.2 AI Integration (Gemini API)
- **Model:** `gemini-1.5-pro` or `gemini-1.5-flash` for high-speed structured JSON generation.
- **Safety:** Instruction-tuning to ensure the JSON structure is never broken.
- **Context Handling:** Feeding the entire profile as a single context block to minimize hallucinations.

### 4.3 Data Models (TypeScript)
```typescript
interface UserProfile {
  goals: DietGoal[];
  city: string;
  staples: string[];
  proteins: string[];
  veggies: string[];
  cooking: string[];
  shoppingFreq: string;
  cookingTime: string;
  avatar: string;
  notes?: string;
}

interface WeeklyPlan {
  title: string;
  dietGoal: string;
  meals: DailyPlan[];
  shoppingList: {
    firstTrip: ShoppingItem[];
    secondTrip: ShoppingItem[];
  };
}
```

---

## 5. UI/UX Specifications

### 5.1 Screens
1. **Onboarding:** Multi-step wizard with category-based selection (pill buttons).
2. **Dashboard:** Vertical scroll for day content, horizontal scroll for days of the week.
3. **Shopping List:** Two-pane view for shopping batches.
4. **Butler Interface:** Minimalist overlay for conversational input.

### 5.2 Key Interactions
- **Meal Switch:** Drag or click day labels to flip the plan.
- **Regeneration:** "Sparkles" effect during AI calculation to manage perceived latency.
- **Reset:** Safety gate (Confirmation dialog) before wiping the profile.

---

## 6. Future Expansion (Roadmap)
- **Multi-user Sync:** Firebase integration for collaborative family shopping lists.
- **Image Recognition:** Upload a photo of your fridge for "Cleaning the Fridge" recipe generation.
- **Wearable Integration:** Syncing with health data (Apple Health/Google Fit) to adjust calorie targets automatically.

---
**PRD Author:** NutriButler AI Engineering Team  
**Status:** Implementation Ready
