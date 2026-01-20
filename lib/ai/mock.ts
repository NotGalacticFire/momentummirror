import { createHash } from "crypto";
import type { AIProvider, FrictionLogInput, InterventionInput } from "./provider";
import { ClusterResultSchema, InterventionResultSchema } from "./schemas";

const BASE_CLUSTERS = [
  {
    key: "unclear_next_step",
    name: "Unclear Next Step",
    description: "Ambiguity about the first move delays action.",
    signals: ["unsure where to start", "need a clearer next action"]
  },
  {
    key: "context_switching",
    name: "Context Switching",
    description: "Switching contexts fragments focus and slows progress.",
    signals: ["too many tabs", "jumping between tasks"]
  },
  {
    key: "perfection_loop",
    name: "Perfection Loop",
    description: "Over-polishing blocks forward momentum.",
    signals: ["rewriting the same part", "chasing perfect wording"]
  },
  {
    key: "low_energy",
    name: "Low Energy",
    description: "Low energy makes tasks feel heavier than they are.",
    signals: ["tired", "hard to start"]
  },
  {
    key: "too_big",
    name: "Too Big",
    description: "The task size feels overwhelming without a slice.",
    signals: ["too many steps", "scope feels huge"]
  },
  {
    key: "no_clear_reward",
    name: "No Clear Reward",
    description: "Lack of immediate payoff reduces motivation.",
    signals: ["no visible progress", "feels thankless"]
  }
];

const INTERVENTIONS: Record<
  string,
  Array<{
    title: string;
    instruction: string;
    quickInstruction?: string;
    why: [string, string, string];
  }>
> = {
  unclear_next_step: [
    {
      title: "Name the next 3",
      instruction: "List 3 possible next actions, circle the smallest, do only that.",
      quickInstruction: "Write 3 next actions, pick the smallest.",
      why: [
        "Your logs point to unclear first steps.",
        "Choosing a small action reduces decision load.",
        "This takes under 60 seconds and unlocks motion."
      ]
    }
  ],
  context_switching: [
    {
      title: "Close the extras",
      instruction: "Pick 1 target, close 5 tabs/apps that are not needed now.",
      quickInstruction: "Pick 1 target, close 3 tabs/apps.",
      why: [
        "You are bouncing between contexts.",
        "Reducing inputs restores focus quickly.",
        "This is a 60-second reset to cut friction."
      ]
    }
  ],
  perfection_loop: [
    {
      title: "Define done",
      instruction: "Write a 2-line 'done' definition, then stop editing.",
      quickInstruction: "Write a 1-line 'done' definition.",
      why: [
        "Repeated edits are slowing progress.",
        "A clear finish line limits rework.",
        "This takes under 60 seconds and reduces churn."
      ]
    }
  ],
  low_energy: [
    {
      title: "Tiny starter",
      instruction: "Do a 1-minute prep step: open the file and add one bullet.",
      quickInstruction: "Open the file and add one bullet.",
      why: [
        "Low energy favors small entry steps.",
        "Micro-steps lower activation energy.",
        "This fits in under 60 seconds."
      ]
    }
  ],
  too_big: [
    {
      title: "Slice it",
      instruction: "Write the smallest shippable slice in 5 words, then circle it.",
      quickInstruction: "Write the smallest slice in 5 words.",
      why: [
        "The scope feels too large right now.",
        "Naming a slice makes the task approachable.",
        "This takes under 60 seconds and narrows focus."
      ]
    }
  ],
  no_clear_reward: [
    {
      title: "Visible win",
      instruction: "Pick one quick win you can finish in 60 seconds and note it.",
      quickInstruction: "Pick one quick win you can finish in 60 seconds.",
      why: [
        "You need a visible payoff to stay engaged.",
        "A quick win restores momentum fast.",
        "This is doable in under 60 seconds."
      ]
    }
  ]
};

const GENERIC_INTERVENTION = {
  title: "One clear step",
  instruction: "Write the next physical action in 7 words or less.",
  quickInstruction: "Write the next physical action in 7 words.",
  why: [
    "Your logs show friction at the start.",
    "A concrete step lowers restart cost.",
    "This takes under 60 seconds and restores momentum."
  ] as [string, string, string]
};

export class MockProvider implements AIProvider {
  name = "mock:v1";
  source: "MOCK" = "MOCK";

  async cluster(logs: FrictionLogInput[]) {
    const seed = hashToInt(JSON.stringify(logs));
    const count = 3 + (seed % 4);
    const shuffled = stableShuffle(BASE_CLUSTERS, seed);
    const selected = shuffled.slice(0, count).map((cluster, index) => ({
      ...cluster,
      exampleLogId: logs[(seed + index) % Math.max(logs.length, 1)]?.id ?? `seed_${index}`
    }));
    const dominant = selected[seed % selected.length].key;

    return ClusterResultSchema.parse({
      clusters: selected,
      dominantClusterKey: dominant
    });
  }

  async intervention(input: InterventionInput) {
    const seed = hashToInt(JSON.stringify(input));
    const templates = INTERVENTIONS[input.clusterKey] ?? [GENERIC_INTERVENTION];
    const choice = templates[seed % templates.length];
    const useQuick = input.timeAvailableMin <= 5 || input.energy <= 2;

    const result = {
      title: choice.title,
      instruction: useQuick && choice.quickInstruction ? choice.quickInstruction : choice.instruction,
      why: choice.why,
      clusterKey: input.clusterKey
    };

    return InterventionResultSchema.parse(result);
  }
}

function hashToInt(value: string): number {
  const hash = createHash("sha256").update(value).digest("hex");
  return Number.parseInt(hash.slice(0, 8), 16);
}

function stableShuffle<T>(items: T[], seed: number): T[] {
  return [...items]
    .map((item, index) => ({
      item,
      sortKey: hashToInt(`${seed}:${index}:${JSON.stringify(item)}`)
    }))
    .sort((a, b) => a.sortKey - b.sortKey)
    .map((entry) => entry.item);
}
