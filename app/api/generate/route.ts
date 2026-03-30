import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const { distance, currentFitness, targetTime, longRunTime, weeklyMileage, raceHistory } = await req.json();

    if (!distance || !currentFitness || !targetTime) {
      return NextResponse.json({ error: "Race distance, current fitness, and target time are required." }, { status: 400 });
    }

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: "https://api.deepseek.com/v1",
    });

    const systemPrompt = "You are an expert running coach and exercise physiologist. Provide detailed, evidence-based race pacing and training strategies.";

    const userPrompt = `Create a comprehensive running race strategy and training plan for:

- Race Distance: ${distance}
- Current Fitness Level: ${currentFitness}
- Target Race Time: ${targetTime}
- Long Run Time (current): ${longRunTime || "Not specified"}
- Current Weekly Mileage: ${weeklyMileage || "Not specified"} km
- Race History / Notes: ${raceHistory || "None provided"}

Please provide:

1. **Race Pace Breakdown** — Target pace per km/mile for the ${distance}, broken into segments (start, middle, finish). Explain the rationale (even pace vs negative split strategy).
2. **Mile/Km Splits Table** — Predicted split times for each segment of the race.
3. **Training Paces** — Calculate the following based on the target race pace:
   - Easy / Recovery pace
   - Tempo / Threshold pace
   - Interval / VO2max pace
   - Long run pace
   Use Jack Daniels or similar formula methodology.
4. **Key Training Sessions** — 2-3 key workouts per week that will prepare specifically for this race distance and target time.
5. **Weekly Structure** — Recommended weekly mileage progression, rest days, and cross-training.
6. **Race Day Nutrition Strategy** — Pre-race meal timing, in-race fueling (carbohydrates, hydration), and gut training recommendations.
7. **Taper Plan** — How to reduce training volume in the 2-3 weeks before the race without losing fitness.
8. **Pacing Cues** — What to focus on at each race segment (e.g., first 5K = "relax and settle").

Format with tables where helpful. Be specific with times and paces.`;

    const completion = await openai.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 3000,
    });

    const output = completion.choices[0]?.message?.content || "No response generated.";

    return NextResponse.json({ output });
  } catch (error: any) {
    console.error("DeepSeek API error:", error?.message || error);
    return NextResponse.json(
      { error: "Failed to generate race strategy. Please try again." },
      { status: 500 }
    );
  }
}
