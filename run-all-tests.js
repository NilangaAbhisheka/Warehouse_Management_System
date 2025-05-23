const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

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
function runCommand(command, directory) {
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
    return false;
  }
}

// Main execution function
async function runAllTests() {
  console.log(`${colors.bright}${colors.blue}=== WAREHOUSE MANAGEMENT SYSTEM - TEST RUNNER ===${colors.reset}\n`);
  
  let allPassed = true;
  
  // Client tests
  console.log(`${colors.bright}${colors.green}Running Client Tests${colors.reset}`);
  allPassed = runCommand('npm run lint', 'client') && allPassed;
  
  // Run all client tests
  allPassed = runCommand('npm run test', 'client') && allPassed;
  
  // Server tests
  console.log(`\n${colors.bright}${colors.green}Running Server Tests${colors.reset}`);
  allPassed = runCommand('npm run lint', 'server') && allPassed;
  
  // Run specific new server tests first (optional, helps identify new feature issues quickly)
  console.log(`${colors.bright}${colors.green}Running New Server Feature Tests${colors.reset}`);
  allPassed = runCommand('npx jest tests/models/SystemMetric.test.js tests/models/ActivityLog.test.js tests/logs.test.js', 'server') && allPassed;
  
  // Run all server tests
  allPassed = runCommand('npm run test:once', 'server') && allPassed;
  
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