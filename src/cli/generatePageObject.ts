#!/usr/bin/env node
import { Command } from 'commander';
import inquirer from 'inquirer';
import chalk from 'chalk';
import { chromium } from '@playwright/test';
import * as path from 'path';
import { PageObjectGenerator } from '../generators/PageObjectGenerator';
import { NavigationHelper } from '../generators/NavigationHelper';
import { TestSetup } from '../utils/TestSetup';
import { EnvironmentConfig } from '../utils/EnvironmentConfig';

const program = new Command();

program
  .name('generate-page-object')
  .description('Generate Page Object Models for Playwright')
  .version('1.0.0')
  .option('-e, --env <environment>', 'Environment (dev, qa, prod)', 'qa')
  .option('-h, --headless', 'Run in headless mode', false)
  .option('-o, --output <path>', 'Output directory')
  .action(async (options) => {
    await generatePageObjectCLI(options);
  });

export async function generatePageObjectCLI(options: any = {}) {
  console.log(chalk.blue('🎭 Playwright Page Object Generator'));
  console.log(chalk.gray('=====================================\n'));

  try {
    // Load environment configuration
    const envConfig = new EnvironmentConfig(options.env);
    const config = await envConfig.load();

    if (!envConfig.validateConfig(config)) {
      console.log(chalk.yellow('\n💡 Please ensure your environment variables are set correctly.'));
      return;
    }

    // Interactive prompts
    const answers = await inquirer.prompt([
      {
        type: 'input',
        name: 'pageName',
        message: 'Enter the page name (e.g., "User Management"):',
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
        default: options.output || './pageObjects',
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
        password: config.password
      });

      // Navigate to target page
      if (answers.navigationPath !== 'custom') {
        console.log(chalk.yellow(`🧭 Navigating via: ${answers.navigationPath}`));
        await NavigationHelper.navigateToPath(page, answers.navigationPath);
      } else {
        console.log(chalk.yellow('\n⏳ Please manually navigate to the target page...'));
        await inquirer.prompt([{
          type: 'input',
          name: 'continue',
          message: 'Press Enter when ready...'
        }]);
      }

      // Generate page object
      const generator = new PageObjectGenerator(page);
      const outputPath = await generator.generatePageObject(
        answers.pageName,
        answers.outputDir || options.output || './pageObjects'
      );

      console.log(chalk.green('\n✅ Page object generated successfully!'));
      console.log(chalk.gray(`📁 Output: ${outputPath}`));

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