// Test script for full three-agent orchestration
// Enable mock mode for testing when API is unavailable
process.env.USE_MOCK_AI = 'true';

import { runEventPlanner } from './orchestrator.js';

async function testOrchestration() {
  console.log('Testing Full Three-Agent Orchestration...\n');

  const input = {
    eventType: 'Wedding',
    date: '2026-12-25',
    budget: 500000,
    guestCount: 150
  };

  console.log('Input:', JSON.stringify(input, null, 2));
  console.log('\nRunning orchestration...\n');

  try {
    const result = await runEventPlanner(input);

    if (result.success) {
      console.log('✅ SUCCESS!');
      console.log('\n=== TIMELINE ===');
      result.timeline.forEach(t => {
        console.log(`  ${t.agent}: ${t.status} (${t.timestamp}ms)`);
      });
      console.log(`\nTotal execution time: ${result.totalTime}ms`);

      console.log('\n=== MASTERMINDS OUTPUT ===');
      console.log(JSON.stringify(result.mastermind, null, 2));

      console.log('\n=== WORKHORSE OUTPUT ===');
      console.log(JSON.stringify(result.workhorse, null, 2));

      console.log('\n=== DEVIL OUTPUT ===');
      console.log(JSON.stringify(result.devil, null, 2));
    } else {
      console.log('❌ FAILED:', result.error);
      console.log('\nTimeline:', JSON.stringify(result.timeline, null, 2));
    }

    return result.success;
  } catch (error) {
    console.log('❌ UNHANDLED ERROR:', error.message);
    console.log(error.stack);
    return false;
  }
}

testOrchestration().then(success => {
  process.exit(success ? 0 : 1);
});