import type { Reply } from "./types";
import { detectSafetyRisk } from "./safety";

type Scenario = { id: string; prompt: string; keywords: RegExp; reply: Reply };

const r = (p: Omit<Reply, "spoken" | "clarifyingQuestion" | "askAge" | "safety"> & Partial<Reply>): Reply => ({
  clarifyingQuestion: null,
  askAge: false,
  safety: false,
  spoken: "",
  ...p,
});

export const DEMO_SCENARIOS: Scenario[] = [
  {
    id: "playground",
    prompt: "He won't leave the playground and he's screaming",
    keywords: /playground|park|leave|leaving/i,
    reply: r({
      acknowledgement: "Leaving somewhere fun is so hard for little ones, and standing there while he screams is exhausting. You're not doing anything wrong.",
      suggestions: ["Get down to his eye level and name the feeling before the limit.", "Offer a small choice so he feels some control."],
      phrases: ["You really love it here. It's hard to stop.", "Do you want to hop like a bunny or stomp like a dinosaur to the car?"],
      followUp: "How old is he, and does this happen every time you leave?",
    }),
  },
  {
    id: "bedtime",
    prompt: "Bedtime is a battle every single night",
    keywords: /bed|sleep|night/i,
    reply: r({
      acknowledgement: "Nightly battles wear you down, especially when you're tired too. Wanting a calmer evening makes complete sense.",
      suggestions: ["Keep the same short routine every night, in the same order.", "Give one 'last thing' choice so the ending feels predictable."],
      phrases: ["First pyjamas, then two books, then cuddles.", "Which book should be our last one tonight?"],
      followUp: "What part of bedtime feels hardest right now?",
    }),
  },
  {
    id: "meltdown",
    prompt: "She's having a full meltdown in the supermarket",
    keywords: /shop|store|supermarket|public|meltdown/i,
    reply: r({
      acknowledgement: "Public meltdowns feel so exposed. Take one slow breath — anyone watching who's a parent has been there.",
      suggestions: ["Move somewhere quieter if you can and stay close.", "Use very few words until the storm passes."],
      phrases: ["I'm right here. You're safe.", "When you're ready, we'll finish together."],
      followUp: "Is she starting to settle, or is it still building?",
    }),
  },
  {
    id: "siblings",
    prompt: "My son keeps hitting his little sister",
    keywords: /hit|hitting|sibling|sister|brother/i,
    reply: r({
      acknowledgement: "It's scary and frustrating to see one child hurt another. Wanting to protect both of them shows how much you care.",
      suggestions: ["Calmly separate them and check on the one who was hit first.", "Then give the hitter a better way to show the big feeling."],
      phrases: ["I won't let you hit. You can stomp your feet or squeeze this pillow.", "You were really angry. Let's figure it out together."],
      followUp: "Do you notice what usually happens right before he hits?",
    }),
  },
  {
    id: "guilt",
    prompt: "I yelled at my daughter and I feel terrible",
    keywords: /yell|shout|guilt|terrible|bad parent|lost my temper/i,
    reply: r({
      acknowledgement: "That guilt shows how much you love her. Losing your temper doesn't make you a bad parent — it makes you human.",
      suggestions: ["Go back and repair; it teaches her that relationships can be mended.", "Keep it short and warm, then move on together."],
      phrases: ["I'm sorry I yelled. You didn't deserve that. I love you.", "Next time I'll take a breath first."],
      followUp: "Would it help to talk about what was happening right before?",
    }),
  },
  {
    id: "eating",
    prompt: "He refuses to eat anything except crackers",
    keywords: /eat|food|picky|dinner|lunch/i,
    reply: r({
      acknowledgement: "Mealtime worries can feel really heavy. Picky eating is very common at this age, and you're paying attention.",
      suggestions: ["Put one 'safe' food on the plate next to a new one, with no pressure.", "Let him serve himself a little to build curiosity."],
      phrases: ["You don't have to eat it. It can just sit on your plate.", "Want to try the crunchy carrot or the soft one?"],
      followUp: "How old is he? It helps me suggest what's typical.",
      askAge: true,
    }),
  },
  {
    id: "morning",
    prompt: "Mornings are chaos and we're always late",
    keywords: /morning|late|school|daycare|shoes|dress/i,
    reply: r({
      acknowledgement: "Rushed mornings are stressful for everyone. It makes sense you want them to feel smoother.",
      suggestions: ["Turn the routine into a simple picture checklist.", "Give a two-minute warning before each change."],
      phrases: ["What's next on your morning chart?", "Two more minutes of play, then shoes on."],
      followUp: "Which step usually gets stuck?",
    }),
  },
];

export const DEMO_SAFETY_REPLY: Reply = r({
  acknowledgement: "Thank you for telling me. What you're feeling right now matters, and you deserve support from a real person.",
  suggestions: [
    "If anyone is in danger, call your local emergency number now — 112 in India.",
    "If you feel close to hurting your child, put them somewhere safe, like their cot, and step away for a few minutes.",
  ],
  phrases: [],
  followUp: "You can call a helpline any time. The numbers are on your screen.",
  safety: true,
});

const DEMO_FALLBACK: Reply = r({
  acknowledgement: "That sounds like a lot to carry right now. You reached out, and that matters.",
  suggestions: ["Take one slow breath before you respond.", "Name your child's feeling out loud before setting the limit."],
  phrases: ["You're feeling really big feelings. I'm here."],
  followUp: "Can you tell me a bit more about what's happening and how old your child is?",
  askAge: true,
});

export function matchDemoScenario(text: string): Scenario | undefined {
  return DEMO_SCENARIOS.find((s) => s.keywords.test(text));
}

export function demoReply(text: string): Reply {
  if (detectSafetyRisk(text)) return withSpoken(DEMO_SAFETY_REPLY);
  return withSpoken(matchDemoScenario(text)?.reply ?? DEMO_FALLBACK);
}

function withSpoken(rep: Reply): Reply {
  const spoken = [
    rep.acknowledgement,
    ...rep.suggestions,
    rep.phrases.length ? `You could say: ${rep.phrases.join(" ... ")}` : "",
    rep.followUp,
  ]
    .filter(Boolean)
    .join(" ");
  return { ...rep, spoken };
}
