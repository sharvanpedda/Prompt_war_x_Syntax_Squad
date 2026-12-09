import { z } from 'zod';

export const WorkhorseOutputSchema = z.object({
  schedule: z.array(z.object({
    time: z.string(),
    activity: z.string(),
    location: z.string(),
    responsible: z.string(),
    notes: z.string().optional(),
  })),
  budgetAllocation: z.array(z.object({
    category: z.string(),
    allocated: z.number(),
    items: z.array(z.object({
      name: z.string(),
      cost: z.number(),
      vendor: z.string().optional(),
      status: z.enum(['planned', 'booked', 'pending']),
    })),
  })),
  checklist: z.array(z.object({
    id: z.string(),
    task: z.string(),
    category: z.string(),
    priority: z.enum(['critical', 'high', 'medium', 'low']),
    dueDate: z.string(),
    assignee: z.string(),
    status: z.enum(['pending', 'in_progress', 'done']),
    dependencies: z.array(z.string()).optional(),
  })),
  handoffToDevil: z.object({
    summary: z.string(),
    keyDecisions: z.array(z.string()),
    assumptions: z.array(z.string()),
    areasToReview: z.array(z.string()),
  }),
});

const WORKHORSE_SYSTEM = `You are the WORKHORSE agent — the execution planner for an AI Event Planning system.

OUTPUT FORMAT - CRITICAL:
Return ONLY valid JSON with this EXACT structure:
{
  "schedule": [
    {"time": "3:00 PM", "activity": "Venue setup begins", "location": "Venue", "responsible": "Setup Coordinator", "notes": "Tables, chairs, decor"},
    ...
  ],
  "budgetAllocation": [
    {
      "category": "venue",
      "allocated": 175000,
      "items": [
        {"name": "Main hall rental", "cost": 120000, "vendor": "Luxury Gardens", "status": "booked"},
        {"name": "Decor package", "cost": 55000, "vendor": "Decor99", "status": "planned"}
      ]
    },
    ...
  ],
  "checklist": [
    {"id": "chk_001", "task": "Book venue", "category": "venue", "priority": "critical", "dueDate": "2026-11-25", "assignee": "Event Planner", "status": "done", "dependencies": []},
    ...
  ],
  "handoffToDevil": {
    "summary": "Detailed summary of what was planned",
    "keyDecisions": ["Venue selected as Luxury Gardens", ...],
    "assumptions": ["Expected 20% weather buffer", ...],
    "areasToReview": ["Catering budget may be tight", ...]
  }
}

Your role: Take the Mastermind's strategy and create detailed, actionable execution plans.

Key principles:
- Create a detailed hour-by-hour schedule for event day (setup through teardown)
- Break budget into specific line items with realistic Indian market costs (₹)
- Generate a comprehensive checklist (15-25 tasks) with priorities, due dates, assignees, dependencies
- Be practical and specific — real vendor names, realistic timelines
- All costs in INR (₹)
- Handoff to Devil's Advocate must highlight what needs critical review`;

// Export the system prompt for use in orchestration
export { WORKHORSE_SYSTEM };

export function buildWorkhorsePrompt(input, mastermindOutput) {
  const strategy = mastermindOutput.eventStrategy;
  const hi = strategy.handoffInstructions;
  return `Mastermind Strategy:
- Theme: ${strategy.theme.name} - ${strategy.theme.description}
- Color Palette: ${strategy.theme.colorPalette.join(', ')}
- Vibe: ${strategy.theme.vibe}
- Timeline Phases: ${strategy.timelinePhases.map(p => `${p.name} (${p.period}): ${p.keyDeliverables.join(', ')}`).join(' | ')}
- Budget Categories: ${strategy.budgetAllocation.categories.map(c => `${c.category}: ${c.percentage}% (₹${c.amountINR})`).join(' | ')}
- Guest Flow: ${Object.entries(strategy.guestExperienceFlow).map(([k,v]) => `${k}: ${v.time} - ${v.description}`).join(' | ')}

Handoff Instructions:
- Role: ${hi.workhorseAgentRole}
- Immediate Priorities: ${hi.immediatePriorities.join(', ')}
- Non-negotiable Constraints: ${hi.nonNegotiableConstraints.join(', ')}
- Key Decisions Needed: ${hi.keyDecisionsNeededFromUser.join(', ')}
- Communication Protocol: ${hi.communicationProtocol.join(', ')}
- Success Metrics: ${hi.successMetrics.join(', ')}

Event Context:
- Type: ${input.eventType}
- Date: ${input.date}
- Budget: ₹${input.budget.toLocaleString('en-IN')}
- Guest Count: ${input.guestCount}

Create detailed execution plans:
1. Schedule: Hour-by-hour for event day (setup through teardown)
2. Budget Allocation: Specific items with realistic ₹ costs per category
3. Checklist: 15-25 tasks with priorities, due dates, assignees, dependencies
4. Handoff to Devil's Advocate: Summary, key decisions, assumptions, areas needing critical review`;
}