import { Page, Locator } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { ElementInfo } from '../types';

export class PageObjectGenerator {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async generatePageObject(pageName: string, outputDir: string): Promise<string> {
    console.log(`🔍 Analyzing page: ${pageName}`);
    
    const elements = await this.analyzePage();
    const pageObjectCode = this.generatePageObjectCode(pageName, elements);
    
    // Ensure output directory exists
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    const className = `${pageName.replace(/\s+/g, '')}Page`;
    const fileName = `${className}.ts`;
    const filePath = path.join(outputDir, fileName);
    
    fs.writeFileSync(filePath, pageObjectCode);
    
    console.log(`✅ Page object generated: ${filePath}`);
    console.log(`📊 Elements found: ${elements.length}`);
    
    return filePath;
  }

  async analyzePage(): Promise<ElementInfo[]> {
    console.log('🔍 Analyzing page elements...');
    
    const elements: ElementInfo[] = [];
    
    // Analyze different types of elements
    await this.analyzeButtons(elements);
    await this.analyzeInputs(elements);
    await this.analyzeLinks(elements);
    await this.analyzeHeadings(elements);
    await this.analyzeSelects(elements);
    
    console.log(`Found ${elements.length} elements`);
    return elements;
  }

  private async analyzeButtons(elements: ElementInfo[]): Promise<void> {
    const buttons = await this.page.locator('button, input[type="button"], input[type="submit"]').all();
    
    for (const button of buttons) {
      try {
        const text = await button.innerText();
        const selector = await this.generateSelector(button);
        
        if (selector) {
          elements.push({
            selector,
            type: 'button',
            suggestedVariableName: this.generateVariableName(text || 'button'),
            text: text || undefined
          });
        }
      } catch (error) {
        // Skip elements that can't be analyzed
      }
    }
  }

  private async analyzeInputs(elements: ElementInfo[]): Promise<void> {
    const inputs = await this.page.locator('input, textarea').all();
    
    for (const input of inputs) {
      try {
        const type = await input.getAttribute('type') || 'text';
        if (type === 'button' || type === 'submit') continue;
        
        const placeholder = await input.getAttribute('placeholder');
        const name = await input.getAttribute('name');
        const id = await input.getAttribute('id');
        const selector = await this.generateSelector(input);
        
        if (selector) {
          elements.push({
            selector,
            type: 'input',
            suggestedVariableName: this.generateVariableName(
              placeholder || name || id || `input${elements.length + 1}`
            ),
            placeholder: placeholder || undefined
          });
        }
      } catch (error) {
        // Skip elements that can't be analyzed
      }
    }
  }

  private async analyzeLinks(elements: ElementInfo[]): Promise<void> {
    const links = await this.page.locator('a[href]').all();
    
    for (const link of links) {
      try {
        const text = await link.innerText();
        const href = await link.getAttribute('href');
        const selector = await this.generateSelector(link);
        
        if (selector && text.trim()) {
          elements.push({
            selector,
            type: 'link',
            suggestedVariableName: this.generateVariableName(text),
            text: text || undefined,
            attributes: { href: href || '' }
          });
        }
      } catch (error) {
        // Skip elements that can't be analyzed
      }
    }
  }

  private async analyzeHeadings(elements: ElementInfo[]): Promise<void> {
    const headings = await this.page.locator('h1, h2, h3, h4, h5, h6').all();
    
    for (const heading of headings) {
      try {
        const text = await heading.innerText();
        const selector = await this.generateSelector(heading);
        
        if (selector && text.trim()) {
          elements.push({
            selector,
            type: 'heading',
            suggestedVariableName: this.generateVariableName(text),
            text: text || undefined
          });
        }
      } catch (error) {
        // Skip elements that can't be analyzed
      }
    }
  }

  private async analyzeSelects(elements: ElementInfo[]): Promise<void> {
    const selects = await this.page.locator('select').all();
    
    for (const select of selects) {
      try {
        const name = await select.getAttribute('name');
        const id = await select.getAttribute('id');
        const selector = await this.generateSelector(select);
        
        if (selector) {
          elements.push({
            selector,
            type: 'select',
            suggestedVariableName: this.generateVariableName(
              name || id || `select${elements.length + 1}`
            )
          });
        }
      } catch (error) {
        // Skip elements that can't be analyzed
      }
    }
  }

  private async generateSelector(locator: Locator): Promise<string | null> {
    try {
      // Try to get a good selector
      const id = await locator.getAttribute('id');
      if (id) return `#${id}`;
      
      const dataTestId = await locator.getAttribute('data-testid');
      if (dataTestId) return `[data-testid="${dataTestId}"]`;
      
      const name = await locator.getAttribute('name');
      if (name) return `[name="${name}"]`;
      
      const className = await locator.getAttribute('class');
      if (className) {
        const classes = className.split(' ').filter(c => c.length > 0);
        if (classes.length > 0) return `.${classes[0]}`;
      }
      
      // Fallback to tag name
      const tagName = await locator.evaluate(el => el.tagName.toLowerCase());
      return tagName;
      
    } catch (error) {
      return null;
    }
  }

  private generateVariableName(text: string): string {
    return text
      .replace(/[^a-zA-Z0-9\s]/g, '')
      .trim()
      .split(/\s+/)
      .map((word, index) => 
        index === 0 
          ? word.toLowerCase() 
          : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
      )
      .join('');
  }

  private generatePageObjectCode(pageName: string, elements: ElementInfo[]): string {
    const className = `${pageName.replace(/\s+/g, '')}Page`;
    
    const imports = `import { Page, Locator, expect } from '@playwright/test';`;
    
    const classDeclaration = `export class ${className} {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }`;

    const locators = elements.map(element => 
      `  get ${element.suggestedVariableName}(): Locator {
    return this.page.locator('${element.selector}');
  }`
    ).join('\n\n');

    const methods = this.generateMethods(elements);

    return `${imports}

${classDeclaration}

  // Locators
${locators}

  // Methods
${methods}
}`;
  }

  private generateMethods(elements: ElementInfo[]): string {
    const methods: string[] = [];
    
    // Generate fill methods for inputs
    const inputs = elements.filter(e => e.type === 'input');
    inputs.forEach(input => {
      const methodName = `fill${input.suggestedVariableName.charAt(0).toUpperCase() + input.suggestedVariableName.slice(1)}`;
      methods.push(`  async ${methodName}(value: string): Promise<void> {
    await this.${input.suggestedVariableName}.fill(value);
  }`);
    });

    // Generate click methods for buttons
    const buttons = elements.filter(e => e.type === 'button');
    buttons.forEach(button => {
      const methodName = `click${button.suggestedVariableName.charAt(0).toUpperCase() + button.suggestedVariableName.slice(1)}`;
      methods.push(`  async ${methodName}(): Promise<void> {
    await this.${button.suggestedVariableName}.click();
  }`);
    });

    // Generate verification methods
    methods.push(`  async verifyPageLoaded(): Promise<void> {
    // Add your page-specific verification logic here
    await this.page.waitForLoadState('networkidle');
  }`);

    return methods.join('\n\n');
  }
}