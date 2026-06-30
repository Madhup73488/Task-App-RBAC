import { runTests } from './test/ticket.service.test';

(async () => {
  try {
    await runTests();
    console.log('\nAll tests passed');
    process.exit(0);
  } catch (err) {
    console.error('\nTests failed:', err);
    process.exit(1);
  }
})();
