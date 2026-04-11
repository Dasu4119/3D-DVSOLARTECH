// Simple Express server without external dependencies
import('./startup.js').catch(err => {
  console.error('Startup error:', err);
  process.exit(1);
});
