import { SarvamAIClient } from 'sarvamai';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load environment variables from .env file
// Try multiple paths for flexibility
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const possiblePaths = [
  join(process.cwd(), '.env'),
  join(__dirname, '..', '.env'),
];

for (const envPath of possiblePaths) {
  try {
    const result = dotenv.config({ path: envPath });
    if (result.parsed) {
      console.log(`[DEBUG] Loaded .env from: ${envPath}`);
      break;
    }
  } catch (e) {
    // Continue trying other paths
  }
}

// Sarvam AI configuration
const SARVAM_API_URL = 'https://api.sarvam.ai/v2/chat/completions';
const API_KEY = process.env.SARVAM_API_KEY;
const USE_MOCK = process.env.USE_MOCK_AI === 'true';

if (!API_KEY && !USE_MOCK) {
  console.warn('Warning: No API key found. Set SARVAM_API_KEY environment variable.');
  console.warn('Set USE_MOCK_AI=true to use mock mode for development.');
}

let sarvamClient = null;

if (!USE_MOCK && API_KEY) {
  try {
    sarvamClient = new SarvamAIClient({
      apiSubscriptionKey: API_KEY,
    });
    console.log('[DEBUG] Sarvam AI client initialized successfully');
  } catch (e) {
    console.warn('Failed to initialize Sarvam AI client, will use mock mode:', e.message);
  }
}

// Model selection: glm5.3-flash for balanced performance, sarvam-105b for higher quality
const MODEL = process.env.SARVAM_MODEL || 'glm5.3-flash';

/**
 * Find all complete JSON objects in a string, return the first one that looks like valid output
 */
function extractJsonFromResponse(response) {
  const content = response?.choices?.[0]?.message?.content;

  if (!content || content.trim().length === 0) {
    throw new Error('Empty response content');
  }

  // First, try to find a complete JSON object using brace matching
  const firstBrace = content.indexOf('{');
  if (firstBrace === -1) {
    throw new Error('No JSON object found in response - no opening brace');
  }

  // Extract from first brace
  let depth = 0;
  let inString = false;
  let escapeNext = false;
  let jsonStr = '';

  for (let i = firstBrace; i < content.length; i++) {
    const char = content[i];

    if (escapeNext) {
      jsonStr += char;
      escapeNext = false;
      continue;
    }

    if (char === '\\') {
      jsonStr += char;
      escapeNext = true;
      continue;
    }

    if (char === '"') {
      inString = !inString;
      jsonStr += char;
      continue;
    }

    if (!inString) {
      if (char === '{') {
        depth++;
      } else if (char === '}') {
        depth--;
        jsonStr += char;
        if (depth === 0) {
          break;
        }
        continue;
      }
      jsonStr += char;
    } else {
      jsonStr += char;
    }
  }

  if (depth !== 0) {
    throw new Error('Could not find complete JSON object - mismatched braces');
  }

  return jsonStr;
}

// Mock responses for development when API is unavailable
const MOCK_RESPONSES = {
  mastermind: {
    eventStrategy: {
      theme: {
        name: "Elegant Winter Garden Wedding",
        description: "A sophisticated winter wedding featuring mixed metal centerpieces with white roses, eucalyptus garlands, string lights, candles, and crystal accents on wooden tables. Warm gold metallics contrast beautifully with icy blue and ivory florals.",
        colorPalette: ["#D4AF37", "#FFFFFF", "#B2DFDB", "#1E90FF", "#98FB98"],
        vibe: "Sophisticated yet intimate winter celebration with warm metallic accents",
        decorStyle: "Mixed metal centerpieces with white roses, eucalyptus garlands, string lights, candles, and crystal accents on wooden tables"
      },
      timelinePhases: [
        { phase: 1, name: "Planning", period: "6 weeks before - event", keyDeliverables: ["theme finalized", "venue booked", "vendor contracts signed"], priority: "high" },
        { phase: 2, name: "Styling", period: "5 weeks before - event", keyDeliverables: ["invitations sent", "attire finalized", "seating chart started"], priority: "high" },
        { phase: 3, name: "Preparation", period: "2 weeks before - event", keyDeliverables: ["final payments", "timeline distributed", "emergency kit ready"], priority: "critical" },
        { phase: 4, name: "Event Day", period: "Day of event", keyDeliverables: ["setup complete", "ceremony on time", "guest care", "teardown"], priority: "critical" },
        { phase: 5, name: "Post-Event", period: "1 week after - event", keyDeliverables: ["thank you notes", "vendor feedback", "photo delivery"], priority: "medium" },
        { phase: 6, name: "Follow-up", period: "1 month after - event", keyDeliverables: ["final payments reconciled", "memories shared"], priority: "low" }
      ],
      budgetAllocation: {
        totalBudgetINR: 500000,
        categories: [
          { category: "venue", percentage: 35, amountINR: 175000, notes: "Luxury venue with indoor/outdoor options" },
          { category: "catering", percentage: 25, amountINR: 125000, notes: "Multi-course plated dinner with premium ingredients" },
          { category: "catering_and_desserts", percentage: 8, amountINR: 40000, notes: "Artisanal wedding cake and dessert bar" },
          { category: "decor_and_floral", percentage: 7, amountINR: 35000, notes: "Professional floral design and event styling" },
          { category: "photography_and_videography", percentage: 10, amountINR: 50000, notes: "Full day coverage with edited deliverables" },
          { category: "invitations_and_printing", percentage: 2, amountINR: 10000, notes: "Premium printed invites and signage" },
          { category: "attire_and_beauty", percentage: 5, amountINR: 25000, notes: "Bridal attire and hair/makeup services" },
          { category: "music_and_entertainment", percentage: 5, amountINR: 25000, notes: "Live musicians for ceremony, DJ for reception" },
          { category: "transportation_and_accommodation", percentage: 3, amountINR: 15000, notes: "Guest shuttles and out-of-town accommodations" },
          { category: "miscellaneous_and_contingency", percentage: 5, amountINR: 25000, notes: "Buffer for unexpected expenses" }
        ],
        validation: { sumPercentage: 100, sumAmountINR: 500000 }
      },
      guestExperienceFlow: {
        arrival: { time: "4:00 PM", description: "Guest arrival and welcome drinks with signature cocktail" },
        ceremony: { time: "5:00 PM", description: "Wedding ceremony under floral arch with live musicians" },
        cocktailAndPhotos: { time: "6:30 PM", description: "Cocktail hour, passed hors d'oeuvres, and couple photos" },
        receptionAndDinner: { time: "7:30 PM", description: "Plated dinner with multi-course menu, speeches, and cake cutting" },
        dancingAndCelebration: { time: "9:00 PM", description: "Open bar and dancing with DJ and surprise performance" },
        farewell: { time: "12:00 AM", description: "Guest departure with favors and transportation arrangements" }
      },
      risksAndMitigations: [
        { risk: "Weather forecast uncertain for outdoor ceremony", likelihood: "Medium", impact: "High", mitigation: "Book tent rental now, have indoor backup venue confirmed with key contact" },
        { risk: "Catering costs may exceed budget with premium ingredients", likelihood: "Low", impact: "Medium", mitigation: "Negotiate set menu pricing, prepare ingredient substitution list" },
        { risk: "Guest illness or no-shows affecting per-person costs", likelihood: "Medium", impact: "Low", mitigation: "Include 5% buffer in per-person catering, confirm RSVPs weekly" },
        { risk: "Key vendor cancellation on event day", likelihood: "Low", impact: "High", mitigation: "Have backup vendor list, ensure all contracts have cancellation terms" },
        { risk: "Transportation delays for evening guests", likelihood: "Medium", impact: "Medium", mitigation: "Schedule shuttle return 2 hours after event, provide ride-share codes" }
      ],
      handoffInstructions: {
        workhorseAgentRole: "Create detailed hour-by-hour schedule and specific line-item budget",
        immediatePriorities: ["Venue booking confirmation", "Vendor selection and contracts", "Guest accommodation arrangements"],
        nonNegotiableConstraints: ["Budget cannot exceed ₹500,000", "Event date: 2026-12-25", "All guests must be accommodated comfortably"],
        keyDecisionsNeededFromUser: ["Venue type preference (indoor/outdoor)", "Guest accommodation needs (local/hotel)", "Must-have entertainment"],
        communicationProtocol: ["Daily updates via WhatsApp group", "Critical decisions via phone call", "Vendor communications tracked in spreadsheet"],
        successMetrics: ["All vendors confirmed by 4 weeks prior", "Budget variance < 5%", "Guest satisfaction survey > 4.5/5"]
      }
    }
  },
  workhorse: null, // Will be generated dynamically
  devil: null     // Will be generated dynamically
};

export async function callAgent(systemPrompt, userPrompt, schema, maxRetries = 2, input = {}) {
  // Check if we should use mock mode - automatically use mock when no API key is available
  const isMockMode = USE_MOCK || !sarvamClient || !API_KEY;

  if (isMockMode) {
    console.error(`[DEBUG] Using MOCK mode for agent call`);

    let mockResponse = null;

    if (systemPrompt.includes('MASTERMIND')) {
      mockResponse = { ...MOCK_RESPONSES.mastermind };
      // Update Mastermind with input-specific values
      if (input.eventType === 'corporate') {
        mockResponse.eventStrategy.theme.name = "Corporate Executive Summit";
        mockResponse.eventStrategy.theme.description = "A professional corporate summit featuring modern conference aesthetics with clean lines, contemporary color palettes, and state-of-the-art presentation technology.";
        mockResponse.eventStrategy.theme.colorPalette = ["#2563EB", "#000000", "#F3F4F6", "#6B7280"];
        mockResponse.eventStrategy.theme.vibe = "Professional, innovative, and results-focused corporate gathering";
        mockResponse.eventStrategy.theme.decorStyle = "Modern conference setup with digital displays, clean sightlines, and professional branding";
      }
      mockResponse.eventStrategy.budgetAllocation.totalBudgetINR = input.budget || 500000;
      mockResponse.eventStrategy.budgetAllocation.categories.forEach(cat => {
        cat.amountINR = Math.round((input.budget || 500000) * (cat.percentage / 100));
      });
    } else if (systemPrompt.includes('WORKHORSE')) {
      mockResponse = generateMockWorkhorse(input);
    } else if (systemPrompt.includes('DEVIL')) {
      mockResponse = generateMockDevil(input);
    }

    if (mockResponse && schema) {
      const result = schema.safeParse(mockResponse);
      if (!result.success) {
        console.error('Mock schema validation failed:', result.error.message);
      } else {
        console.error(`[DEBUG] Mock mode: schema validation passed`);
        return result.data;
      }
    }

    return mockResponse;
  }

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      console.error(`[DEBUG] Calling ${MODEL} via Sarvam AI (attempt ${attempt + 1}/${maxRetries + 1})`);

      // Build the prompt combining system and user prompts for Sarvam API
      const messages = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ];

      const response = await sarvamClient.chat.completionsV2({
        model: MODEL,
        messages: messages,
        max_tokens: 4000,
        temperature: 0.3,
        reasoning_effort: 'low',
      });

      console.error(`[DEBUG] Received response, extracting JSON...`);

      const jsonText = extractJsonFromResponse(response);
      console.error(`[DEBUG] Extracted JSON length: ${jsonText.length}`);

      const parsed = JSON.parse(jsonText);

      // Validate against schema if provided
      if (schema) {
        const result = schema.safeParse(parsed);
        if (!result.success) {
          console.error(`[DEBUG] Schema validation failed:`, result.error.errors.map(e => e.message).join(', '));
          throw new Error(`Schema validation failed: ${result.error.message}`);
        }
        console.error(`[DEBUG] Schema validation passed`);
        return result.data;
      }

      console.error(`[DEBUG] No schema provided, returning raw parsed JSON`);
      return parsed;
    } catch (error) {
      console.error(`[DEBUG] Agent call attempt ${attempt + 1} failed:`, error.message);
      if (attempt === maxRetries) {
        throw new Error(`Agent failed after ${maxRetries + 1} attempts: ${error.message}`);
      }
      // Wait before retry - exponential backoff
      const waitTime = 2000 * Math.pow(2, attempt);
      console.error(`[DEBUG] Waiting ${waitTime}ms before retry...`);
      await new Promise(r => setTimeout(r, waitTime));
    }
  }
}

// Event type specific mock data generators
function generateMockWorkhorse(input, mastermindOutput) {
  const eventType = input?.eventType || 'wedding';
  const budget = input?.budget || 500000;
  const guestCount = input?.guestCount || 100;
  const budgetRatio = budget / 500000;
  const guestRatio = guestCount / 150;

  // Event-specific adjustments
  if (eventType === 'corporate') {
    return {
      schedule: [
        { time: "7:00 AM", activity: "Venue setup - stage, AV, registration tables", location: "Venue", responsible: "Setup Manager", notes: "Test microphones and presentation systems" },
        { time: "9:00 AM", activity: "Registration opens - attendee check-in", location: "Lobby", responsible: "Guest Services", notes: "Badge printing and welcome packets" },
        { time: "9:30 AM", activity: "Keynote session", location: "Main Hall", responsible: "MC", notes: "Speaker introduction and timing" },
        { time: "10:30 AM", activity: "Coffee break - networking", location: "Foyer", responsible: "Catering", notes: "Coffee, tea, light snacks" },
        { time: "11:00 AM", activity: "Breakout sessions A/B", location: "Rooms 1-3", responsible: "Session Leads", notes: "Parallel tracks with Q&A" },
        { time: "12:30 PM", activity: "Lunch - networking buffet", location: "Dining Hall", responsible: "Catering", notes: "Boxed meals for those in session" },
        { time: "1:30 PM", activity: "Workshop sessions", location: "Training Rooms", responsible: "Facilitators", notes: "Interactive working sessions" },
        { time: "3:00 PM", activity: "Afternoon tea - sponsor expo", location: "Exhibit Hall", responsible: "Event Manager", notes: "Coffee, tea, light refreshments" },
        { time: "4:00 PM", activity: "Panel discussion", location: "Main Hall", responsible: "Moderator", notes: "Industry experts on stage" },
        { time: "5:00 PM", activity: "Closing remarks and awards", location: "Main Hall", responsible: "MC", notes: "Key takeaways and next steps" },
        { time: "5:30 PM", activity: "Networking reception", location: "Lobby", responsible: "Catering", notes: "Wine, beer, appetizers" },
        { time: "7:00 PM", activity: "Teardown and venue close", location: "Venue", responsible: "Team Leads", notes: "Equipment return, cleanup" }
      ],
      budgetAllocation: Object.entries(budget * 0.85).map(([cat, amount]) => ({
        category: cat,
        allocated: Math.round(amount),
        items: [
          { name: `${cat} package`, cost: Math.round(amount * 0.6), vendor: "Event Solutions", status: "booked" },
          { name: `Additional ${cat}`, cost: Math.round(amount * 0.25), vendor: "Local Vendor", status: "planned" }
        ]
      })),
      checklist: [
        { id: "chk_001", task: "Book venue with AV capabilities", category: "venue", priority: "critical", dueDate: new Date(Date.now() + 60*24*1000).toISOString().split('T')[0], assignee: "Event Planner", status: "done", dependencies: [] },
        { id: "chk_002", task: "Finalize speaker lineup", category: "speakers", priority: "critical", dueDate: new Date(Date.now() + 45*24*1000).toISOString().split('T')[0], assignee: "Program Chair", status: "done", dependencies: [] },
        { id: "chk_003", task: "Send save-the-dates", category: "communications", priority: "high", dueDate: new Date(Date.now() + 30*24*1000).toISOString().split('T')[0], assignee: "Marketing Team", status: "done", dependencies: ["chk_001"] },
        { id: "chk_004", task: "Book catering for corporate event", category: "catering", priority: "critical", dueDate: new Date(Date.now() + 50*24*1000).toISOString().split('T')[0], assignee: "Catering Manager", status: "done", dependencies: [] },
        { id: "chk_005", task: "Finalize agenda and materials", category: "program", priority: "high", dueDate: new Date(Date.now() + 25*24*1000).toISOString().split('T')[0], assignee: "Program Chair", status: "pending", dependencies: ["chk_002"] },
        { id: "chk_006", task: "Book AV equipment", category: "technology", priority: "critical", dueDate: new Date(Date.now() + 35*24*1000).toISOString().split('T')[0], assignee: "Tech Lead", status: "done", dependencies: ["chk_001"] },
        { id: "chk_007", task: "Design signage and badges", category: "design", priority: "medium", dueDate: new Date(Date.now() + 20*24*1000).toISOString().split('T')[0], assignee: "Design Team", status: "pending", dependencies: [] },
        { id: "chk_008", task: "Send invitations", category: "communications", priority: "high", dueDate: new Date(Date.now() + 18*24*1000).toISOString().split('T')[0], assignee: "Marketing Team", status: "pending", dependencies: ["chk_001"] },
        { id: "chk_009", task: "Collect RSVPs", category: "guest_management", priority: "high", dueDate: new Date(Date.now() + 14*24*1000).toISOString().split('T')[0], assignee: "Event Planner", status: "pending", dependencies: ["chk_008"] },
        { id: "chk_010", task: "Prepare welcome packets", category: "materials", priority: "high", dueDate: new Date(Date.now() + 7*24*1000).toISOString().split('T')[0], assignee: "Operations", status: "pending", dependencies: ["chk_009"] },
        { id: "chk_011", task: "Set up sponsor expo", category: "exhibits", priority: "high", dueDate: new Date(Date.now() + 3*24*1000).toISOString().split('T')[0], assignee: "Exhibit Manager", status: "pending", dependencies: [] },
        { id: "chk_012", task: "Final tech rehearsal", category: "technology", priority: "critical", dueDate: new Date(Date.now() + 1*24*1000).toISOString().split('T')[0], assignee: "Tech Lead", status: "pending", dependencies: ["chk_006"] },
        { id: "chk_013", task: "Day-of volunteer assignments", category: "staffing", priority: "high", dueDate: new Date(Date.now()).toISOString().split('T')[0], assignee: "Event Manager", status: "pending", dependencies: ["chk_012"] },
        { id: "chk_014", task: "Post-event follow-up", category: "communication", priority: "medium", dueDate: new Date(Date.now() + 7*24*1000).toISOString().split('T')[0], assignee: "Marketing Team", status: "pending", dependencies: ["chk_013"] }
      ],
      handoffToDevil: {
        summary: `Detailed execution plan for ${eventType.charAt(0).toUpperCase() + eventType.slice(1)} event with ₹${budget.toLocaleString('en-IN')} budget for ${guestCount} attendees. Includes hour-by-hour schedule, budget allocation, and comprehensive checklist.`,
        keyDecisions: [
          "Venue selected with integrated AV capabilities",
          "Budget split: 40% venue, 25% catering, 20% speakers, 15% technology",
          "Agenda finalized with keynote and breakout sessions"
        ],
        assumptions: [
          "Expected 10% no-show rate for RSVPs",
          "All speakers will arrive 30 min early for tech check",
          "WiFi capacity sufficient for ${guestCount + 50} devices"
        ],
        areasToReview: [
          "Catering budget includes service charge - may add 10%",
          "AV equipment rental may require additional technician fees",
          "Speaker travel and accommodation costs not included in budget"
        ]
      }
    };
  }

  // Generic/ wedding-style default
  return {
    schedule: [
      { time: "7:00 AM", activity: "Venue setup begins - tables, chairs, decor", location: "Venue", responsible: "Setup Coordinator", notes: "Check power outlets, test lighting" },
      { time: "8:30 AM", activity: "Decor installation - centerpieces, floral arrangements", location: "Venue", responsible: "Decor Team", notes: "Allow 2 hours for setup" },
      { time: "10:30 AM", activity: "Catering prep - kitchen setup, display tables", location: "Kitchen", responsible: "Caterer", notes: "Confirm menu with chef" },
      { time: "12:00 PM", activity: "Audio/visual setup - sound check, microphone testing", location: "Venue", responsible: "AV Technician", notes: "Test ceremony music" },
      { time: "2:00 PM", activity: "Vendor arrivals - photo booth, photo truck, rentals", location: "Venue", responsible: "Event Manager", notes: "Coordinate delivery times" },
      { time: "3:30 PM", activity: "Guest arrival - welcome drinks, seating setup", location: "Reception Area", responsible: "Staff Team", notes: "Have name cards ready" },
      { time: "5:00 PM", activity: "Ceremony - processional, vows, recessional", location: "Ceremony Site", responsible: "Officiant", notes: "Signal for music cues" },
      { time: "6:00 PM", activity: "Cocktail hour - hors d'oeuvres, drinks, photos", location: "Courtyard", responsible: "Bartenders", notes: "Keep beverages flowing" },
      { time: "7:30 PM", activity: "Dinner service - plated courses, speeches, cake", location: "Dining Hall", responsible: "Maître d'", notes: "Coordinate with MC" },
      { time: "9:30 PM", activity: "Dancing - open bar, DJ set, special songs", location: "Dance Floor", responsible: "DJ", notes: "Take requests" },
      { time: "11:30 PM", activity: "Late night snacks - food truck or snack bar", location: "Lounge Area", responsible: "Caterer", notes: "Keep warm" },
      { time: "12:30 AM", activity: "Teardown - breakdown, cleanup, vendor checkout", location: "Venue", responsible: "Team Leads", notes: "Follow venue guidelines" }
    ],
    budgetAllocation: [
      {
        category: "venue",
        allocated: Math.round(budget * 0.35),
        items: [
          { name: "Main hall rental", cost: Math.round(budget * 0.25), vendor: "Event Venue", status: "booked" },
          { name: "Catering package", cost: Math.round(budget * 0.15), vendor: "Gourmet Events", status: "booked" }
        ]
      },
      {
        category: "catering",
        allocated: Math.round(budget * 0.25),
        items: [
          { name: "3-course plated dinner", cost: Math.round(budget * 0.18), vendor: "Gourmet Events", status: "booked" },
          { name: "Bar service (open bar)", cost: Math.round(budget * 0.07), vendor: "Premium Drinks Co", status: "pending" }
        ]
      },
      {
        category: "decor_and_floral",
        allocated: Math.round(budget * 0.07),
        items: [
          { name: "Floral arrangements", cost: Math.round(budget * 0.04), vendor: "Bloom Studio", status: "booked" },
          { name: "Centerpieces", cost: Math.round(budget * 0.02), vendor: "Bloom Studio", status: "planned" }
        ]
      },
      {
        category: "photography_and_videography",
        allocated: Math.round(budget * 0.10),
        items: [
          { name: "Wedding photography package", cost: Math.round(budget * 0.07), vendor: "Shutter Story Studios", status: "booked" },
          { name: "Videography coverage", cost: Math.round(budget * 0.03), vendor: "Frame Perfect Films", status: "booked" }
        ]
      },
      {
        category: "invitations_and_printing",
        allocated: Math.round(budget * 0.02),
        items: [
          { name: "Custom invitation suite", cost: Math.round(budget * 0.015), vendor: "Paper & Ink", status: "booked" },
          { name: "Day-of signage", cost: Math.round(budget * 0.005), vendor: "Design Prints", status: "planned" }
        ]
      },
      {
        category: "attire_and_beauty",
        allocated: Math.round(budget * 0.05),
        items: [
          { name: "Bridal makeup trial", cost: Math.round(budget * 0.02), vendor: "Glam Studio", status: "booked" },
          { name: "Wedding day hair & makeup", cost: Math.round(budget * 0.03), vendor: "Glam Studio", status: "booked" }
        ]
      },
      {
        category: "music_and_entertainment",
        allocated: Math.round(budget * 0.05),
        items: [
          { name: "String quartet (ceremony)", cost: Math.round(budget * 0.03), vendor: "Melody Makers", status: "booked" },
          { name: "DJ service (reception)", cost: Math.round(budget * 0.02), vendor: "Beat Drop DJ", status: "booked" }
        ]
      },
      {
        category: "transportation_and_accommodation",
        allocated: Math.round(budget * 0.03),
        items: [
          { name: "Guest shuttle service", cost: Math.round(budget * 0.02), vendor: "Ride Share Co", status: "booked" }
        ]
      },
      {
        category: "miscellaneous_and_contingency",
        allocated: Math.round(budget * 0.08),
        items: [
          { name: "Emergency fund", cost: Math.round(budget * 0.05), vendor: "N/A", status: "pending" },
          { name: "Wedding favors", cost: Math.round(budget * 0.03), vendor: "Craft Studio", status: "planned" }
        ]
      }
    ],
    checklist: [
      { id: "chk_001", task: "Book venue", category: "venue", priority: "critical", dueDate: new Date(Date.now() + 60*24*1000).toISOString().split('T')[0], assignee: "Event Planner", status: "done", dependencies: [] },
      { id: "chk_002", task: "Finalize guest list", category: "guest_management", priority: "high", dueDate: new Date(Date.now() + 45*24*1000).toISOString().split('T')[0], assignee: "Bride", status: "done", dependencies: [] },
      { id: "chk_003", task: "Send save-the-dates", category: "invitations", priority: "high", dueDate: new Date(Date.now() + 30*24*1000).toISOString().split('T')[0], assignee: "Event Planner", status: "done", dependencies: ["chk_001"] },
      { id: "chk_004", task: "Book photographer", category: "photography", priority: "critical", dueDate: new Date(Date.now() + 45*24*1000).toISOString().split('T')[0], assignee: "Event Planner", status: "done", dependencies: [] },
      { id: "chk_005", task: "Book caterer", category: "catering", priority: "critical", dueDate: new Date(Date.now() + 40*24*1000).toISOString().split('T')[0], assignee: "Event Planner", status: "done", dependencies: [] },
      { id: "chk_006", task: "Create seating chart", category: "guest_management", priority: "medium", dueDate: new Date(Date.now() + 25*24*1000).toISOString().split('T')[0], assignee: "Bride", status: "pending", dependencies: ["chk_002", "chk_004"] },
      { id: "chk_007", task: "Order invitations", category: "invitations", priority: "high", dueDate: new Date(Date.now() + 20*24*1000).toISOString().split('T')[0], assignee: "Event Planner", status: "pending", dependencies: ["chk_001"] },
      { id: "chk_008", task: "Schedule tasting", category: "catering", priority: "high", dueDate: new Date(Date.now() + 18*24*1000).toISOString().split('T')[0], assignee: "Bride", status: "pending", dependencies: ["chk_005"] },
      { id: "chk_009", task: "Book florist", category: "decor", priority: "high", dueDate: new Date(Date.now() + 20*24*1000).toISOString().split('T')[0], assignee: "Event Planner", status: "done", dependencies: ["chk_001", "chk_006"] },
      { id: "chk_010", task: "Finalize menu", category: "catering", priority: "critical", dueDate: new Date(Date.now() + 15*24*1000).toISOString().split('T')[0], assignee: "Couple", status: "pending", dependencies: ["chk_005", "chk_008"] },
      { id: "chk_011", task: "Book DJ", category: "music", priority: "high", dueDate: new Date(Date.now() + 25*24*1000).toISOString().split('T')[0], assignee: "Event Planner", status: "done", dependencies: [] },
      { id: "chk_012", task: "Schedule hair/makeup trial", category: "beauty", priority: "high", dueDate: new Date(Date.now() + 15*24*1000).toISOString().split('T')[0], assignee: "Bride", status: "pending", dependencies: [] },
      { id: "chk_013", task: "Confirm attire", category: "beauty", priority: "medium", dueDate: new Date(Date.now() + 10*24*1000).toISOString().split('T')[0], assignee: "Couple", status: "pending", dependencies: ["chk_012"] },
      { id: "chk_014", task: "Send invitations", category: "invitations", priority: "high", dueDate: new Date(Date.now() + 15*24*1000).toISOString().split('T')[0], assignee: "Event Planner", status: "pending", dependencies: ["chk_007"] },
      { id: "chk_015", task: "Collect RSVPs", category: "guest_management", priority: "high", dueDate: new Date(Date.now() + 14*24*1000).toISOString().split('T')[0], assignee: "Event Planner", status: "pending", dependencies: ["chk_014"] },
      { id: "chk_016", task: "Prepare wedding favors", category: "favors", priority: "medium", dueDate: new Date(Date.now() + 10*24*1000).toISOString().split('T')[0], assignee: "Bride", status: "pending", dependencies: [] },
      { id: "chk_017", task: "Create emergency kit", category: "day_of", priority: "critical", dueDate: new Date(Date.now() + 5*24*1000).toISOString().split('T')[0], assignee: "Maid of Honor", status: "pending", dependencies: [] },
      { id: "chk_018", task: "Confirm all vendor arrival times", category: "day_of", priority: "critical", dueDate: new Date(Date.now() + 5*24*1000).toISOString().split('T')[0], assignee: "Event Planner", status: "pending", dependencies: ["chk_001", "chk_005", "chk_009", "chk_011"] },
      { id: "chk_019", task: "Final payment rundown", category: "finance", priority: "medium", dueDate: new Date(Date.now() + 4*24*1000).toISOString().split('T')[0], assignee: "Finance Manager", status: "pending", dependencies: ["chk_001", "chk_005", "chk_009", "chk_011"] },
      { id: "chk_020", task: "Rehearsal dinner planning", category: "rehearsal", priority: "medium", dueDate: new Date(Date.now() + 3*24*1000).toISOString().split('T')[0], assignee: "Couple", status: "pending", dependencies: ["chk_006"] }
    ],
    handoffToDevil: {
      summary: `Detailed execution plan for Elegant Winter Garden Wedding on ${input?.date || 'December 25, 2026'} with ₹${budget?.toLocaleString('en-IN') || 500000} budget for ${guestCount} guests. Includes hour-by-hour schedule, budget allocation across 10 categories, and comprehensive 20-item checklist with priorities and dependencies.`,
      keyDecisions: [
        "Venue selected as Luxury Gardens for combined indoor/outdoor flexibility",
        "Budget allocation: 35% venue, 25% catering, 10% photography, 7% decor",
        "Catering menu finalized with 3-course plated dinner option",
        "DJ selected from Beat Drop DJ for reception entertainment"
      ],
      assumptions: [
        "Expected 20% weather buffer for December outdoor ceremony",
        "All vendors will arrive on time for 5 PM ceremony start",
        "RSVPs will confirm 150 guests as estimated",
        "Power will be available for all required equipment"
      ],
      areasToReview: [
        "Catering budget at 25% may be tight for premium ingredients",
        "December weather risk requires tent rental confirmation",
        "Transportation logistics need daily shuttle coordination",
        "Photography timeline needs 2-hour buffer for golden hour shots"
      ]
    }
  };
}

function generateMockDevil(input, mastermindOutput, workhorseOutput) {
  const eventType = input?.eventType || 'wedding';
  const budget = input?.budget || 500000;
  const guestCount = input?.guestCount || 100;
  const eventDate = input?.date || '2026-12-25';

  // Corporate event specific devil review
  if (eventType === 'corporate') {
    return {
      riskReview: [
        {
          risk: "Speaker no-show or technical issues during keynote",
          category: "technical",
          severity: "high",
          likelihood: "possible",
          impact: "Audience engagement drops, negative brand perception",
          mitigation: "Confirm speaker attendance 48 hours prior, have backup presentation",
          contingencyPlan: "Activate backup speaker or recorded content",
          owner: "Tech Lead",
          status: "identified"
        },
        {
          risk: "Catering costs exceed budget with premium menu",
          category: "budget",
          severity: "medium",
          likelihood: "likely",
          impact: "Budget overrun of 10-15%",
          mitigation: "Negotiate per-person cap, prepare simpler menu option",
          contingencyPlan: "Switch to buffet service if needed",
          owner: "Catering Manager",
          status: "identified"
        },
        {
          risk: "Low attendance due to competing industry events",
          category: "guest_experience",
          severity: "medium",
          likelihood: "possible",
          impact: "Reduced ROI on venue and catering investment",
          mitigation: "Early promotion, exclusive pre-event content",
          contingencyPlan: "Hybrid online component for missing attendees",
          owner: "Marketing Team",
          status: "identified"
        },
        {
          risk: "WiFi network cannot handle all attendees",
          category: "technical",
          severity: "high",
          likelihood: "likely",
          impact: "Networking apps and live polling fail",
          mitigation: "Order enterprise-grade equipment 2x expected capacity",
          contingencyPlan: "Mobile hotspot backups for key areas",
          owner: "IT Team",
          status: "mitigated"
        },
        {
          risk: "Speaker travel delays during holiday season",
          category: "vendor",
          severity: "medium",
          likelihood: "possible",
          impact: "Keynote slot may need coverage",
          mitigation: "Require speakers to arrive 48 hours early",
          contingencyPlan: "Pre-recorded welcome message ready",
          owner: "Program Chair",
          status: "identified"
        }
      ],
      budgetCritique: {
        overruns: [
          { category: "catering", riskAmount: Math.round(budget * 0.10), reason: "Holiday weekend pricing premium" }
        ],
        savingsOpportunities: [
          { category: "catering", potentialSaving: Math.round(budget * 0.05), approach: "Negotiate set menu pricing instead of à la carte" },
          { category: "technology", potentialSaving: Math.round(budget * 0.03), approach: "Partner with tech vendor for sponsorship" }
        ],
        verdict: "conditional",
        summary: "Corporate event budget requires careful catering negotiation. Recommend securing speaker availability early and confirming WiFi capacity."
      },
      timelineCritique: {
        conflicts: [
          { activity: "Keynote start at 9:30 AM", issue: "Speaker may need additional tech setup", suggestion: "Add dedicated 2-hour pre-event setup window" },
          { activity: "Networking reception at 5:30 PM", issue: "Overlapping with teardown time", suggestion: "Stagger reception vs teardown by 30 minutes" }
        ],
        buffers: [
          { phase: "Speaker Arrival", recommendedBuffer: "60 minutes", reason: "International speakers may face delays" },
          { phase: "Networking", recommendedBuffer: "30 minutes", reason: "Allows natural conversation flow without rushing teardown" }
        ],
        verdict: "needs_revision",
        summary: "Add technical setup buffer before keynote and separate teardown from networking timeline."
      },
      checklistCritique: {
        missingCriticalTasks: [
          { task: "Test WiFi capacity with 2x expected devices", reason: "Corporate events need reliable connectivity for presentations" },
          { task: "Verify speaker travel insurance", reason: "Holiday travel disruptions are common" }
        ],
        priorityAdjustments: [
          { taskId: "chk_012", currentPriority: "critical", suggestedPriority: "critical", reason: "Tech rehearsal must include live polling system test" }
        ],
        verdict: "needs_revision",
        summary: "Missing critical tech and travel insurance tasks. Recommend upgrading WiFi testing priority."
      },
      finalVerdict: {
        overall: "conditional",
        conditions: [
          "Confirm all speakers available 48 hours prior",
          "Test WiFi with 2x capacity before event day",
          "Have backup keynote presenters identified"
        ],
        executiveSummary: "Corporate event plan is solid but requires technical contingency planning. Critical to confirm speaker availability early and test WiFi infrastructure."
      }
    };
  }

  // Generic/ wedding-style default
  return {
    riskReview: [
      {
        risk: "Venue rental at peak season premium dates",
        category: "budget",
        severity: "high",
        likelihood: "possible",
        impact: "Potential 15-20% overrun if booking late",
        mitigation: "Book venue deposit immediately to lock in rate",
        contingencyPlan: "Identify backup venue with similar capacity",
        owner: "Event Planner",
        status: "identified"
      },
      {
        risk: "Weather forecast uncertain for outdoor ceremony",
        category: "weather",
        severity: "critical",
        likelihood: "likely",
        impact: "Rain could disrupt ceremony and photo opportunities",
        mitigation: "Rent clear-span tent and confirm indoor backup",
        contingencyPlan: "Move ceremony to ballroom with floral backdrop",
        owner: "Couple",
        status: "mitigated"
      },
      {
        risk: "Vendor availability on Christmas Eve weekend",
        category: "vendor",
        severity: "high",
        likelihood: "almost_certain",
        impact: "Limited quality vendors available, higher costs",
        mitigation: "Book top vendors by October with non-refundable deposits",
        contingencyPlan: "Maintain list of secondary vendors",
        owner: "Event Planner",
        status: "mitigated"
      },
      {
        risk: "Catering overruns with 150 guests",
        category: "budget",
        severity: "medium",
        likelihood: "possible",
        impact: "Per-person costs increase with higher headcount",
        mitigation: "Negotiate per-person cap in contract",
        contingencyPlan: "Have appetizer-only backup menu ready",
        owner: "Caterer",
        status: "identified"
      },
      {
        risk: "Lighting failure for evening photos",
        category: "technical",
        severity: "medium",
        likelihood: "unlikely",
        impact: "Poor quality photos without proper lighting",
        mitigation: "Test all lighting before event day",
        contingencyPlan: "Rent LED panels as backup",
        owner: "AV Technician",
        status: "identified"
      },
      {
        risk: "Transportation delays for evening guests",
        category: "logistics",
        severity: "medium",
        likelihood: "likely",
        impact: "Guests missing cocktail hour or reception",
        mitigation: "Schedule first shuttle 30 min early",
        contingencyPlan: "Provide ride-share codes as backup",
        owner: "Transportation Coordinator",
        status: "identified"
      }
    ],
    budgetCritique: {
      overruns: [
        { category: "venue", riskAmount: Math.round(budget * 0.04), reason: "Peak season premium for December 25th date" },
        { category: "catering", riskAmount: Math.round(budget * 0.03), reason: "Premium ingredients and holiday weekend pricing" }
      ],
      savingsOpportunities: [
        { category: "transportation", potentialSaving: 5000, approach: "Partner with local limo company for bulk rate" },
        { category: "favors", potentialSaving: 3000, approach: "DIY favor assembly with helper team" },
        { category: "photography", potentialSaving: Math.round(budget * 0.02), approach: "Negotiate package instead of separate photo/video vendors" }
      ],
      verdict: "needs_revision",
      summary: "Budget appears tight with potential overrun risks. Recommend securing venue deposit immediately."
    },
    timelineCritique: {
      conflicts: [
        { activity: "4:00 PM guest arrival", issue: "Setup still in progress at this time", suggestion: "Start venue setup at 8:00 AM instead of 10:00 AM" },
        { activity: "9:30 PM dancing", issue: "Catering breakdown may conflict", suggestion: "Schedule catering breakdown to start at 9:00 PM" }
      ],
      buffers: [
        { phase: "Guest Arrival", recommendedBuffer: "30 minutes", reason: "Peak wedding date may cause late arrivals" },
        { phase: "Photography", recommendedBuffer: "2 hours", reason: "Golden hour shots require precise timing with sunset" }
      ],
      verdict: "needs_revision",
      summary: "Timeline needs 30-minute buffer at start for guest arrival and 2-hour buffer for photography."
    },
    checklistCritique: {
      missingCriticalTasks: [
        { task: "Backup power generator booked", reason: "Outdoor venue power outage risk during dinner service" },
        { task: "Emergency contact list distributed", reason: "No backup communication method if phones fail" }
      ],
      priorityAdjustments: [
        { taskId: "chk_020", currentPriority: "medium", suggestedPriority: "high", reason: "Rehearsal dinner impacts timeline for Christmas Eve guests" }
      ],
      verdict: "needs_revision",
      summary: "Missing critical backup power and emergency contact tasks. Rehearsal dinner planning needs higher priority."
    },
    finalVerdict: {
      overall: "conditional",
      conditions: [
        "Confirm tent rental and indoor backup venue by 2 weeks prior",
        "Secure all vendor contracts with deposits by 1 month prior",
        "Book backup power generator for event day",
        "Finalize photography timeline with 2-hour golden hour buffer"
      ],
      executiveSummary: `The ${eventType} event plan is solid but has risks around holiday weekend vendor availability and weather. Critical to secure venue deposit and backup power immediately. Timeline needs minor adjustments for buffer times.`
    }
  };
}

export { MOCK_RESPONSES, generateMockWorkhorse, generateMockDevil };