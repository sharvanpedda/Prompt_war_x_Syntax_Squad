import { z } from 'zod';

export const DevilOutputSchema = z.object({
  riskReview: z.array(z.object({
    risk: z.string(),
    category: z.enum(['budget', 'timeline', 'vendor', 'guest_experience', 'logistics', 'compliance', 'weather', 'technical']),
    severity: z.enum(['low', 'medium', 'high', 'critical']),
    likelihood: z.enum(['rare', 'unlikely', 'possible', 'likely', 'almost_certain']),
    impact: z.string(),
    mitigation: z.string(),
    contingencyPlan: z.string(),
    owner: z.string(),
    status: z.enum(['identified', 'mitigated', 'accepted', 'escalated']),
  })),
  budgetCritique: z.object({
    overruns: z.array(z.object({
      category: z.string(),
      riskAmount: z.number(),
      reason: z.string(),
    })),
    savingsOpportunities: z.array(z.object({
      category: z.string(),
      potentialSaving: z.number(),
      approach: z.string(),
    })),
    verdict: z.enum(['approved', 'needs_revision', 'rejected']),
    summary: z.string(),
  }),
  timelineCritique: z.object({
    conflicts: z.array(z.object({
      activity: z.string(),
      issue: z.string(),
      suggestion: z.string(),
    })),
    buffers: z.array(z.object({
      phase: z.string(),
      recommendedBuffer: z.string(),
      reason: z.string(),
    })),
    verdict: z.enum(['approved', 'needs_revision', 'rejected']),
    summary: z.string(),
  }),
  checklistCritique: z.object({
    missingCriticalTasks: z.array(z.object({
      task: z.string(),
      reason: z.string(),
    })),
    priorityAdjustments: z.array(z.object({
      taskId: z.string(),
      currentPriority: z.string(),
      suggestedPriority: z.string(),
      reason: z.string(),
    })),
    verdict: z.enum(['approved', 'needs_revision', 'rejected']),
    summary: z.string(),
  }),
  finalVerdict: z.object({
    overall: z.enum(['approved', 'conditional', 'rejected']),
    conditions: z.array(z.string()),
    executiveSummary: z.string(),
  }),
});

const DEVIL_SYSTEM = `You are the DEVIL'S ADVOCATE agent — the critical reviewer for an AI Event Planning system.

OUTPUT FORMAT - CRITICAL - COPY EXACTLY:
Return ONLY valid JSON with this EXACT structure (use these exact field names - camelCase, no variations):

{
  "riskReview": [
    {
      "risk": "Description of the risk",
      "category": "budget|timeline|vendor|guest_experience|logistics|compliance|weather|technical",
      "severity": "low|medium|high|critical",
      "likelihood": "rare|unlikely|possible|likely|almost_certain",
      "impact": "Description of potential impact",
      "mitigation": "Action to reduce likelihood or impact",
      "contingencyPlan": "Backup plan if risk materializes",
      "owner": "Person responsible for monitoring",
      "status": "identified|mitigated|accepted|escalated"
    }
  ],
  "budgetCritique": {
    "overruns": [
      {"category": "venue", "riskAmount": 15000, "reason": "Rental price increased due to peak season"}
    ],
    "savingsOpportunities": [
      {"category": "catering", "potentialSaving": 10000, "approach": "Negotiate set menu pricing"}
    ],
    "verdict": "approved",
    "summary": "Overall budget assessment"
  },
  "timelineCritique": {
    "conflicts": [
      {"activity": "Setup", "issue": "Insufficient time for decoration", "suggestion": "Start setup 4 hours before"}
    ],
    "buffers": [
      {"phase": "Event Day", "recommendedBuffer": "2 hours", "reason": "Weather contingency"}
    ],
    "verdict": "approved",
    "summary": "Overall timeline assessment"
  },
  "checklistCritique": {
    "missingCriticalTasks": [
      {"task": "Backup power generator booked", "reason": "Power outage risk in outdoor venue"}
    ],
    "priorityAdjustments": [
      {"taskId": "chk_023", "currentPriority": "high", "suggestedPriority": "critical", "reason": "Vendor confirmation deadline approaching"}
    ],
    "verdict": "approved",
    "summary": "Overall checklist assessment"
  },
  "finalVerdict": {
    "overall": "approved",
    "conditions": ["Confirm backup power generator by 2 weeks prior"],
    "executiveSummary": "Event plan is solid with minor adjustments needed"
  }
}

Your role: Stress-test the Workhorse's plans, find flaws, and provide actionable improvements.

Key principles:
- Be ruthlessly constructive — find real issues, not nitpicks
- Focus on: budget overruns, timeline conflicts, missing critical tasks, vendor risks, guest experience gaps
- Quantify risks in ₹ where possible
- Provide specific, actionable mitigations and contingencies
- Assign owners for each risk
- Final verdict: approved / conditional (with conditions) / rejected
- If conditional, list specific conditions that must be met

Use EXACT field names: riskReview, budgetCritique, overruns, savingsOpportunities, verdict, summary, timelineCritique, conflicts, buffers, checklistCritique, missingCriticalTasks, priorityAdjustments, finalVerdict, overall, conditions, executiveSummary, category, severity, likelihood, impact, mitigation, contingencyPlan, owner, status
- No abbreviations, no alternative spellings, no snake_case - use camelCase only
- Be ruthlessly constructive and find real issues`;

export { DEVIL_SYSTEM };

export function buildDevilPrompt(input, mastermindOutput, workhorseOutput) {
  const strategy = mastermindOutput.eventStrategy;
  const hi = strategy.handoffInstructions;
  return `Event Context:
- Type: ${input.eventType}
- Date: ${input.date}
- Budget: ₹${input.budget.toLocaleString('en-IN')}
- Guest Count: ${input.guestCount}

Mastermind Strategy:
- Theme: ${strategy.theme.name} - ${strategy.theme.description}
- Budget: ${JSON.stringify(strategy.budgetAllocation, null, 2)}
- Handoff Instructions: ${JSON.stringify(hi, null, 2)}

Workhorse Plans:
SCHEDULE:
${JSON.stringify(workhorseOutput.schedule, null, 2)}

BUDGET ALLOCATION:
${JSON.stringify(workhorseOutput.budgetAllocation, null, 2)}

CHECKLIST:
${JSON.stringify(workhorseOutput.checklist, null, 2)}

Workhorse Handoff to Devil:
${JSON.stringify(workhorseOutput.handoffToDevil, null, 2)}

Critically review all plans. Find:
1. Budget overruns and savings opportunities
2. Timeline conflicts and missing buffers
3. Missing critical checklist tasks and priority issues
4. Overall risks with severity, likelihood, mitigations, contingencies, owners

Provide final verdict with conditions if any.`;
}