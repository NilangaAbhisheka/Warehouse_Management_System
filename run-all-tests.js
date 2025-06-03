import { execSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Define colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m'
};

// Function to run commands and log output
function runCommand(command, directory, ignoreFail = false) {
  const cwd = path.join(process.cwd(), directory);
  
  console.log(`\n${colors.bright}${colors.blue}Running in ${directory}: ${colors.yellow}${command}${colors.reset}\n`);
  
  try {
    execSync(command, { 
      cwd, 
      stdio: 'inherit' 
    });
    return true;
  } catch (error) {
    console.error(`${colors.red}Command failed: ${command}${colors.reset}`);
    return ignoreFail ? true : false;
  }
}

// Main execution function
async function runAllTests() {
  console.log(`${colors.bright}${colors.blue}=== WAREHOUSE MANAGEMENT SYSTEM - TEST RUNNER ===${colors.reset}\n`);
  
  let allPassed = true;
  
  // Client tests
  console.log(`${colors.bright}${colors.green}Running Client Tests${colors.reset}`);
  allPassed = runCommand('npm run lint', 'client') && allPassed;
  
  // Run client component tests
  console.log(`${colors.bright}${colors.green}Running Client Component Tests${colors.reset}`);
  allPassed = runCommand('npx vitest run "./src/tests/components/*.test.jsx"', 'client') && allPassed;
  
  // Run client page tests
  console.log(`${colors.bright}${colors.green}Running Client Page Tests${colors.reset}`);
  allPassed = runCommand('npx vitest run "./src/tests/pages/*.test.jsx"', 'client') && allPassed;
  
  // Run all remaining client tests - use a separate pattern rather than exclude
  console.log(`${colors.bright}${colors.green}Running Remaining Client Tests${colors.reset}`);
  allPassed = runCommand('npx vitest run "./src/tests/!(components|pages)/**/*.test.jsx"', 'client') && allPassed;
  
  // Server tests
  console.log(`\n${colors.bright}${colors.green}Running Server Tests${colors.reset}`);
  allPassed = runCommand('npm run lint', 'server') && allPassed;
  
  // Run server model tests
  console.log(`${colors.bright}${colors.green}Running Server Model Tests${colors.reset}`);
  allPassed = runCommand('npx jest tests/models/SystemMetric.test.js tests/models/ActivityLog.test.js tests/models/Route.test.js tests/models/TruckLoad.test.js', 'server') && allPassed;
  
  // Run server API tests
  console.log(`${colors.bright}${colors.green}Running Server API Tests${colors.reset}`);
  allPassed = runCommand('npx jest tests/logs.test.js tests/sales.test.js tests/reports.test.js', 'server') && allPassed;
  
  // Run server middleware tests
  console.log(`${colors.bright}${colors.green}Running Server Middleware Tests${colors.reset}`);
  allPassed = runCommand('npx jest tests/middleware/performance.test.js', 'server') && allPassed;
  
  // Run any remaining server tests
  console.log(`${colors.bright}${colors.green}Running Remaining Server Tests${colors.reset}`);
  allPassed = runCommand('npx jest --testPathIgnorePatterns "tests/models/" "tests/middleware/" "tests/logs.test.js" "tests/sales.test.js" "tests/reports.test.js"', 'server') && allPassed;
  
  // Generate test coverage report (optional)
  console.log(`${colors.bright}${colors.green}Generating Test Coverage Reports${colors.reset}`);
  // Use ignoreFail=true for coverage commands since they shouldn't affect overall pass/fail
  runCommand('npx jest --coverage', 'server', true);
  runCommand('npx vitest run --coverage', 'client', true);
  
  // Final result
  console.log('\n');
  if (allPassed) {
    console.log(`${colors.bright}${colors.green}✓ All tests passed!${colors.reset}`);
  } else {
    console.log(`${colors.bright}${colors.red}✗ Some tests failed. Please check the output above.${colors.reset}`);
    process.exit(1);
  }
}

// Execute
runAllTests().catch(err => {
  console.error(`${colors.red}Error running tests: ${err}${colors.reset}`);
  process.exit(1);
}); 