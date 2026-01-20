import type { FrictionLogInput, InterventionInput } from "./provider";

export const clusterSystemPrompt = `You are a product analytics assistant. You cluster user friction logs into patterns.
Return ONLY valid JSON. No markdown.`;

export function buildClusterUserPrompt(logs: FrictionLogInput[]): string {
  const exampleLogs = [
    {
      id: "log_1",
      intent: "Write daily plan",
      blocker: "Not sure what the top priority is",
      energy: 3,
      timeAvailableMin: 10,
      contextTags: "planning"
    },
    {
      id: "log_2",
      intent: "Finish draft",
      blocker: "Keep editing the intro",
      energy: 2,
      timeAvailableMin: 15,
      contextTags: "writing,perfection"
    },
    {
      id: "log_3",
      intent: "Start code review",
      blocker: "Too many tabs open",
      energy: 4,
      timeAvailableMin: 20,
      contextTags: "context_switch"
    }
  ];

  const exampleOutput = {
    clusters: [
      {
        key: "unclear_next_step",
        name: "Unclear Next Step",
        description: "Priority ambiguity blocks the first action.",
        signals: ["unsure what to do first", "planning stalls"],
        exampleLogId: "log_1"
      },
      {
        key: "perfection_loop",
        name: "Perfection Loop",
        description: "Over-editing prevents forward progress.",
        signals: ["rewriting the same section", "micro-edits"],
        exampleLogId: "log_2"
      },
      {
        key: "context_switching",
        name: "Context Switching",
        description: "Too many contexts dilute focus.",
        signals: ["too many tabs", "switching tasks"],
        exampleLogId: "log_3"
      }
    ],
    dominantClusterKey: "unclear_next_step"
  };

  return `Cluster the friction logs into 3-6 patterns.
Constraints:
- key must be snake_case
- dominantClusterKey must match a cluster key
- description <= 140 chars
- Return ONLY valid JSON. No markdown.

Example input logs:
${JSON.stringify(exampleLogs, null, 2)}

Example output:
${JSON.stringify(exampleOutput, null, 2)}

Now cluster these logs:
${JSON.stringify(
    logs.map((log) => ({
      id: log.id,
      intent: log.intent,
      blocker: log.blocker,
      energy: log.energy,
      timeAvailableMin: log.timeAvailableMin,
      contextTags: log.contextTags
    })),
    null,
    2
  )}`;
}

export const interventionSystemPrompt = `You are a productivity coach. Generate a micro-intervention that can be done in under 60 seconds.
Return ONLY valid JSON. No markdown.`;

export function buildInterventionUserPrompt(input: InterventionInput): string {
  const exampleInput = {
    clusterKey: "unclear_next_step",
    clusterName: "Unclear Next Step",
    clusterDescription: "Priority ambiguity blocks the first action.",
    signals: ["unsure what to do first", "planning stalls"],
    energy: 2,
    timeAvailableMin: 10
  };

  const exampleOutput = {
    title: "Name it, shrink it",
    instruction: "Write a 3-bullet definition of done. No full sentences.",
    why: [
      "Your logs show unclear end conditions.",
      "Low energy favors clarity over execution.",
      "This takes <60 seconds and reduces restart friction."
    ],
    clusterKey: "unclear_next_step"
  };

  return `Create a micro-intervention based on the cluster.
Constraints:
- title <= 80 chars
- instruction <= 220 chars
- why: exactly 3 bullets, each <= 110 chars
- Must be doable in <= 60 seconds
- Must be specific and non-generic
- Must not mention "as an AI"
- Return ONLY valid JSON. No markdown.

Example input:
${JSON.stringify(exampleInput, null, 2)}

Example output:
${JSON.stringify(exampleOutput, null, 2)}

Now generate for:
${JSON.stringify(input, null, 2)}`;
}
