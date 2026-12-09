import { callAgent } from '../utils/ai-client.js';
import { MastermindOutputSchema, buildMastermindPrompt, MASTERMIND_SYSTEM } from './mastermind.js';
import { WorkhorseOutputSchema, buildWorkhorsePrompt, WORKHORSE_SYSTEM } from './workhorse.js';
import { DevilOutputSchema, buildDevilPrompt, DEVIL_SYSTEM } from './devil.js';

export async function runEventPlanner(input) {
  const startTime = Date.now();
  const timeline = [];

  function log(agent, status, data = {}) {
    timeline.push({
      agent,
      status,
      timestamp: Date.now() - startTime,
      ...data,
    });
  }

  try {
    // Step 1: Mastermind
    log('mastermind', 'started');
    const mastermindOutput = await callAgent(
      MASTERMIND_SYSTEM,
      buildMastermindPrompt(input),
      MastermindOutputSchema,
      2,
      input
    );
    log('mastermind', 'completed', {
      output: {
        eventStrategy: {
          theme: { name: mastermindOutput.eventStrategy.theme.name,
            timelinePhases: mastermindOutput.eventStrategy.timelinePhases.length,
            budgetAllocation: { totalBudgetINR: mastermindOutput.eventStrategy.budgetAllocation.totalBudgetINR }
          }
        }
      }
    });

    // Step 2: Workhorse
    log('workhorse', 'started');
    const workhorseOutput = await callAgent(
      WORKHORSE_SYSTEM,
      buildWorkhorsePrompt(input, mastermindOutput),
      WorkhorseOutputSchema,
      2,
      input
    );
    log('workhorse', 'completed', { output: { schedule: workhorseOutput.schedule?.length || 0, checklist: workhorseOutput.checklist?.length || 0 } });

    // Step 3: Devil's Advocate
    log('devil', 'started');
    const devilOutput = await callAgent(
      DEVIL_SYSTEM,
      buildDevilPrompt(input, mastermindOutput, workhorseOutput),
      DevilOutputSchema,
      2,
      input
    );
    log('devil', 'completed', { output: { verdict: devilOutput.finalVerdict?.overall } });

    return {
      success: true,
      input,
      mastermind: mastermindOutput,
      workhorse: workhorseOutput,
      devil: devilOutput,
      timeline,
      totalTime: Date.now() - startTime,
    };
  } catch (error) {
    log('orchestrator', 'error', { error: error.message });
    return {
      success: false,
      input,
      error: error.message,
      timeline,
      totalTime: Date.now() - startTime,
    };
  }
}