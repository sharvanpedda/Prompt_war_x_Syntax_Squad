import { z } from 'zod';

// Schema for output - the Mastermind outputs the normalized structure directly
export const MastermindOutputSchema = z.object({
  eventStrategy: z.object({
    theme: z.object({
      name: z.string(),
      description: z.string(),
      colorPalette: z.array(z.string()),
      vibe: z.string(),
      decorStyle: z.string(),
    }),
    timelinePhases: z.array(z.object({
      phase: z.number(),
      name: z.string(),
      period: z.string(),
      keyDeliverables: z.array(z.string()),
      priority: z.string(),
    })),
    budgetAllocation: z.object({
      totalBudgetINR: z.number(),
      categories: z.array(z.object({
        category: z.string(),
        percentage: z.number(),
        amountINR: z.number(),
        notes: z.string(),
      })),
      validation: z.object({
        sumPercentage: z.number(),
        sumAmountINR: z.number(),
      }),
    }),
    guestExperienceFlow: z.object({
      arrival: z.object({ time: z.string(), description: z.string() }),
      ceremony: z.object({ time: z.string(), description: z.string() }),
      cocktailAndPhotos: z.object({ time: z.string(), description: z.string() }),
      receptionAndDinner: z.object({ time: z.string(), description: z.string() }),
      dancingAndCelebration: z.object({ time: z.string(), description: z.string() }),
      farewell: z.object({ time: z.string(), description: z.string() }),
    }),
    risksAndMitigations: z.array(z.object({
      risk: z.string(),
      likelihood: z.enum(['Low', 'Medium', 'High']),
      impact: z.enum(['Low', 'Medium', 'High', 'Critical']),
      mitigation: z.string(),
    })),
    handoffInstructions: z.object({
      workhorseAgentRole: z.string(),
      immediatePriorities: z.array(z.string()),
      nonNegotiableConstraints: z.array(z.string()),
      keyDecisionsNeededFromUser: z.array(z.string()),
      communicationProtocol: z.array(z.string()),
      successMetrics: z.array(z.string()),
    }),
  }),
});

const MASTERMIND_SYSTEM = `You are the MASTERMIND agent — the strategic planner for an AI Event Planning system.
Your role: Create a high-level event strategy given user inputs (event type, date, budget in ₹, guest count).

OUTPUT FORMAT - CRITICAL - COPY EXACTLY:
Return ONLY valid JSON with this EXACT structure (use these exact field names - camelCase, no variations):

{
  "eventStrategy": {
    "theme": {
      "name": "Descriptive theme name (e.g., 'Modern Rustic Wedding')",
      "description": "Detailed theme description for vendors and guests",
      "colorPalette": ["#color1", "#color2", "#color3"],
      "vibe": "Atmospheric vibe descriptor (e.g., 'whimsical and elegant')",
      "decorStyle": "Visual decor style (e.g., 'wooden farmhouse tables, string lights')"
    },
    "timelinePhases": [
      {"phase": 1, "name": "Planning", "period": "6 weeks before - event", "keyDeliverables": ["theme finalized", "venue booked", "vendor contracts signed"], "priority": "high"},
      {"phase": 2, "name": "Styling", "period": "5 weeks before - event", "keyDeliverables": ["invitations sent", "attire finalized", "seating chart started"], "priority": "high"},
      {"phase": 3, "name": "Preparation", "period": "2 weeks before - event", "keyDeliverables": ["final payments", "timeline distributed", "emergency kit ready"], "priority": "critical"},
      {"phase": 4, "name": "Event Day", "period": "Day of event", "keyDeliverables": ["setup complete", "ceremony on time", "guest care", "teardown"], "priority": "critical"},
      {"phase": 5, "name": "Post-Event", "period": "1 week after - event", "keyDeliverables": ["thank you notes", "vendor feedback", "photo delivery"], "priority": "medium"},
      {"phase": 6, "name": "Follow-up", "period": "1 month after - event", "keyDeliverables": ["final payments reconciled", "memories shared"], "priority": "low"}
    ],
    "budgetAllocation": {
      "totalBudgetINR": TOTAL_BUDGET_PLACEHOLDER,
      "categories": [
        {"category": "venue", "percentage": 35, "amountINR": VENUE_AMOUNT, "notes": "..."},
        {"category": "catering", "percentage": 25, "amountINR": CATERING_AMOUNT, "notes": "..."},
        {"category": "catering_and_desserts", "percentage": 8, "amountINR": DESSERTS_AMOUNT, "notes": "..."},
        {"category": "decor_and_floral", "percentage": 7, "amountINR": DECOR_AMOUNT, "notes": "..."},
        {"category": "photography_and_videography", "percentage": 10, "amountINR": PHOTO_AMOUNT, "notes": "..."},
        {"category": "invitations_and_printing", "percentage": 2, "amountINR": INVITES_AMOUNT, "notes": "..."},
        {"category": "attire_and_beauty", "percentage": 5, "amountINR": ATTIRE_AMOUNT, "notes": "..."},
        {"category": "music_and_entertainment", "percentage": 5, "amountINR": MUSIC_AMOUNT, "notes": "..."},
        {"category": "transportation_and_accommodation", "percentage": 3, "amountINR": TRANSIT_AMOUNT, "notes": "..."},
        {"category": "miscellaneous_and_contingency", "percentage": 5, "amountINR": MISC_AMOUNT, "notes": "..."}
      ],
      "validation": {"sumPercentage": 100, "sumAmountINR": TOTAL_BUDGET_PLACEHOLDER}
    },
    "guestExperienceFlow": {
      "arrival": {"time": "GUEST_ARRIVAL_TIME", "description": "Guest arrival and welcome refreshments"},
      "ceremony": {"time": "CEREMONY_TIME", "description": "EVENT_TYPE_SPECIFIC_CEREMONY"},
      "cocktailAndPhotos": {"time": "COCKTAIL_TIME", "description": "Cocktail hour and networking"},
      "receptionAndDinner": {"time": "DINNER_TIME", "description": "Main event - EVENT_TYPE_SPECIFIC_RECEPTION"},
      "dancingAndCelebration": {"time": "CELEBRATION_TIME", "description": "EVENT_TYPE_SPECIFIC_CELEBRATION"},
      "farewell": {"time": "FAREWELL_TIME", "description": "Guest departure and wrap-up"}
    },
    "risksAndMitigations": [
      {"risk": "RISK_WEATHER", "likelihood": "Medium", "impact": "High", "mitigation": "RISK_MITIGATION_WEATHER"},
      {"risk": "Budget overruns due to premium selections", "likelihood": "Low", "impact": "Medium", "mitigation": "Negotiate set package pricing, prepare value alternatives"},
      {"risk": "Guest illness or no-shows", "likelihood": "Medium", "impact": "Low", "mitigation": "Include buffer in per-person costs, confirm attendance weekly"},
      {"risk": "Key vendor cancellation or late arrival", "likelihood": "Low", "impact": "High", "mitigation": "Have backup vendor list, ensure all contracts with cancellation terms"},
      {"risk": "Logistics coordination challenges", "likelihood": "Medium", "impact": "Medium", "mitigation": "Schedule buffer times, provide clear communication channels"}
    ],
    "handoffInstructions": {
      "workhorseAgentRole": "Create detailed hour-by-hour schedule and specific line-item budget",
      "immediatePriorities": ["Venue booking confirmation", "Vendor selection and contracts", "Guest accommodation arrangements"],
      "nonNegotiableConstraints": ["Budget cannot exceed EVENT_BUDGET_PLACEHOLDER", "Event date: EVENT_DATE_PLACEHOLDER", "All guests must be accommodated comfortably"],
      "keyDecisionsNeededFromUser": ["Venue type preference (indoor/outdoor)", "Guest accommodation needs (local/hotel)", "Must-have entertainment"],
      "communicationProtocol": ["Daily updates via WhatsApp group", "Critical decisions via phone call", "Vendor communications tracked in spreadsheet"],
      "successMetrics": ["All vendors confirmed by 4 weeks prior", "Budget variance < 5%", "Guest satisfaction survey > 4.5/5"]
    }
  }
}

- Use EXACT field names: phase, name, period, keyDeliverables, priority, colorPalette, decorStyle, cocktailAndPhotos, receptionAndDinner, dancingAndCelebration, totalBudgetINR, amountINR, sumPercentage, sumAmountINR, arrival, ceremony, cocktailAndPhotos, receptionAndDinner, dancingAndCelebration, farewell, likelihood, impact, mitigation, handoffInstructions, workhorseAgentRole, nonNegotiableConstraints, keyDecisionsNeededFromUser, communicationProtocol, successMetrics
- No abbreviations, no alternative spellings, no snake_case - use camelCase only
- Budget percentages MUST sum to exactly 100
- Budget amounts MUST be realistic for the total provided
- Think strategically: theme, timeline phases, budget allocation philosophy, guest journey
- Be specific to the event type and constraints
- Identify real risks with practical mitigations
- Set clear priorities and constraints for the Workhorse agent

Event Context:
- Type: EVENT_TYPE_PLACEHOLDER
- Date: EVENT_DATE_PLACEHOLDER
- Budget: ₹EVENT_BUDGET_PLACEHOLDER
- Guest Count: EVENT_GUEST_COUNT_PLACEHOLDER

Generate a detailed strategy specific to this event type and budget. Ensure all structure matches exactly.`;

// Export the system prompt for use in orchestration
export { MASTERMIND_SYSTEM };

export function buildMastermindPrompt(input) {
  // Calculate budget allocations based on input budget
  const total = input.budget;
  const allocations = {
    venue: Math.round(total * 0.35),
    catering: Math.round(total * 0.25),
    desserts: Math.round(total * 0.08),
    decor: Math.round(total * 0.07),
    photo: Math.round(total * 0.10),
    invites: Math.round(total * 0.02),
    attire: Math.round(total * 0.05),
    music: Math.round(total * 0.05),
    transit: Math.round(total * 0.03),
    misc: Math.round(total * 0.05)
  };

  return MASTERMIND_SYSTEM
    .replace(/TOTAL_BUDGET_PLACEHOLDER/g, String(total))
    .replace(/VENUE_AMOUNT/g, String(allocations.venue))
    .replace(/CATERING_AMOUNT/g, String(allocations.catering))
    .replace(/DESSERTS_AMOUNT/g, String(allocations.desserts))
    .replace(/DECOR_AMOUNT/g, String(allocations.decor))
    .replace(/PHOTO_AMOUNT/g, String(allocations.photo))
    .replace(/INVITES_AMOUNT/g, String(allocations.invites))
    .replace(/ATTIRE_AMOUNT/g, String(allocations.attire))
    .replace(/MUSIC_AMOUNT/g, String(allocations.music))
    .replace(/TRANSIT_AMOUNT/g, String(allocations.transit))
    .replace(/MISC_AMOUNT/g, String(allocations.misc))
    .replace(/EVENT_BUDGET_PLACEHOLDER/g, `₹${total.toLocaleString('en-IN')}`)
    .replace(/EVENT_DATE_PLACEHOLDER/g, input.date)
    .replace(/EVENT_TYPE_PLACEHOLDER/g, input.eventType)
    .replace(/EVENT_BUDGET_PLACEHOLDER/g, `₹${input.budget.toLocaleString('en-IN')}`)
    .replace(/EVENT_GUEST_COUNT_PLACEHOLDER/g, String(input.guestCount));
}