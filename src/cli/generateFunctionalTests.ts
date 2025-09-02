#!/usr/bin/env node
import { Command } from 'commander';
import inquirer from 'inquirer';
import chalk from 'chalk';
import { chromium } from '@playwright/test';
import * as path from 'path'; // Added missing import
import { PageObjectGenerator } from '../generators/PageObjectGenerator';
import { TestScenarioGenerator } from '../generators/TestScenarioGenerator'; // Fixed case - capital T
import { NavigationHelper } from '../generators/NavigationHelper'; // Added missing import
import { TestSetup } from '../utils/TestSetup'; // Added missing import
import { EnvironmentConfig } from '../utils/EnvironmentConfig'; // Added missing import
import { GeneratorConfig } from '../types';

const program = new Command();

program
  .name('generate-functional-tests')
  .description('Generate comprehensive functional tests for Playwright')
  .version('1.0.0')
  .option('-e, --env <environment>', 'Environment (dev, qa, prod)', 'qa')
  .option('-h, --headless', 'Run in headless mode', false)
  .option('-d, --depth <number>', 'Test depth (1 or 2)', '1')
  .option('-o, --output <path>', 'Output directory')
  .action(async (options: {
    env: string;
    headless: boolean;
    depth: string;
    output?: string;
  }) => {
    await generateFunctionalTestsCLI(options);
  });

export async function generateFunctionalTestsCLI(options: any = {}) {
  console.log(chalk.blue('🧪 Playwright Functional Test Generator'));
  console.log(chalk.gray('========================================\n'));

  try {
    // Load environment configuration
    const envConfig = new EnvironmentConfig(options.env);
    const config = await envConfig.load();

    if (!envConfig.validateConfig(config)) {
      console.log(chalk.yellow('\n💡 Please ensure your environment variables are set correctly.'));
      console.log(chalk.gray(`Example .env.${options.env} file:`));
      console.log(chalk.gray(`${options.env.toUpperCase()}_APP_URL=https://your-app.com`));
      console.log(chalk.gray(`${options.env.toUpperCase()}_USERNAME=testuser`));
      console.log(chalk.gray(`${options.env.toUpperCase()}_PASSWORD=testpass`));
      return;
    }

    // Interactive prompts
    const answers = await inquirer.prompt([
      {
        type: 'input',
        name: 'pageName',
        message: 'Enter the page name to test (e.g., "User Management"):',
        validate: (input: string) => input.length > 0 || 'Page name is required'
      },
      {
        type: 'list',
        name: 'navigationPath',
        message: 'Select navigation path:',
        choices: [
          ...Object.keys(NavigationHelper.getNavigationPaths()),
          'custom'
        ]
      },
      {
        type: 'input',
        name: 'outputDir',
        message: 'Output directory:',
        default: options.output || './tests',
        when: !options.output
      }
    ]);

    console.log(chalk.yellow('\n🚀 Launching browser...'));
    
    const browser = await chromium.launch({ headless: options.headless });
    const context = await browser.newContext();
    const page = await browser.newPage();

    try {
      // Setup and navigate
      const testSetup = new TestSetup(page, context);
      await testSetup.setup({
        baseUrl: config.baseUrl,
        username: config.username,
        password: config.password,
        clearStorage: true,
        waitForNetworkIdle: true
      });

      // Navigate to target page
      if (answers.navigationPath !== 'custom') {
        console.log(chalk.yellow(`🧭 Navigating to target page via: ${answers.navigationPath}`));
        try {
          await NavigationHelper.navigateToPath(page, answers.navigationPath);
        } catch (error) {
          console.log(chalk.yellow('⚠️ Navigation failed, please navigate manually'));
          await inquirer.prompt([{
            type: 'input',
            name: 'continue',
            message: 'Press Enter when you\'re on the target page...'
          }]);
        }
      } else {
        console.log(chalk.yellow('\n⏳ Please manually navigate to the target page...'));
        await inquirer.prompt([{
          type: 'input',
          name: 'continue',
          message: 'Press Enter when you\'re on the target page...'
        }]);
      }

      // Show current page info
      const currentUrl = page.url();
      const pageTitle = await page.title();
      console.log(chalk.blue(`\n📄 Current Page:`));
      console.log(chalk.gray(`   URL: ${currentUrl}`));
      console.log(chalk.gray(`   Title: ${pageTitle}`));

      // Generate page object and analyze elements
      console.log(chalk.yellow('\n🔍 Analyzing page and generating page object...'));
      const outputDir = answers.outputDir || options.output || './tests';
      
      const pageObjectGenerator = new PageObjectGenerator(page);
      await pageObjectGenerator.generatePageObject(answers.pageName, path.join(outputDir, 'pageObjects'));
      
      const elements = await pageObjectGenerator.analyzePage();
      
      // Generate test scenarios
      console.log(chalk.yellow('\n🧪 Generating test scenarios...'));
      const testGenerator = new TestScenarioGenerator(page, outputDir);
      const scenarios = await testGenerator.generateTestScenarios(answers.pageName, elements);
      
      // Generate test file
      console.log(chalk.yellow('\n📝 Generating test file...'));
      const testFilePath = await testGenerator.saveTestFile(scenarios, answers.pageName);
      
      // Summary
      console.log(chalk.green('\n🎉 Functional test generation completed!'));
      console.log(chalk.gray(`📁 Test file: ${testFilePath}`));
      console.log(chalk.gray(`🧪 Test scenarios: ${scenarios.length}`));
      console.log(chalk.gray(`   ✅ Positive: ${scenarios.filter(s => s.type === 'positive').length}`));
      console.log(chalk.gray(`   ❌ Negative: ${scenarios.filter(s => s.type === 'negative').length}`));

    } finally {
      await browser.close();
    }

  } catch (error) {
    console.error(chalk.red('❌ Error:'), error);
    process.exit(1);
  }
}

if (require.main === module) {
  program.parse();
}