import yaml from 'js-yaml';
import { readFileSync, existsSync, readdirSync } from 'fs';
import { join } from 'path';

/**
 * Load all JSON config files from the config directory.
 */
function loadAllConfigs(): Record<string, any> {
  const configDir = join(process.cwd(), 'config');
  
  if (!existsSync(configDir)) {
    console.warn('Config directory not found');
    return {};
  }

  const configs: Record<string, any> = {};

  readdirSync(configDir)
    .filter(file => file.endsWith('.json'))
    .forEach(file => {
      const configPath = join(configDir, file);

      try {
        const content = readFileSync(configPath, 'utf-8');
        const configName = file.replace('.json', '');
        configs[configName] = JSON.parse(content);
      } catch (error) {
        console.error(`Failed to parse ${file}:`, error);
      }
    });

  return configs;
}

/**
 * Build the system prompt for the AI by converting all config files to YAML.
 * The prompt is dynamically generated from whatever JSON files exist in config/.
 */
export function buildSystemPrompt(): string {
  const configs = loadAllConfigs();

  if (Object.keys(configs).length === 0) {
    return 'You are a helpful AI assistant for a developer portfolio. Be concise and friendly.';
  }

  const { personality, cv } = configs;
  const sections: string[] = [];

  // Build intro line
  if (cv?.basics?.name && cv?.basics?.label) {
    sections.push(`You are an AI assistant representing ${cv.basics.name}, a ${cv.basics.label}.`);
  } else {
    sections.push('You are an AI assistant for a developer portfolio.');
  }
  sections.push('');

  // Add personality guidelines first (if exists)
  if (personality) {
    sections.push('PERSONALITY & GUIDELINES:');
    sections.push(yaml.dump(personality, { 
      indent: 2,
      lineWidth: -1,
      noRefs: true,
      sortKeys: false
    }));
  }

  // Add all other config data as YAML sections
  Object.entries(configs)
    .filter(([name]) => name !== 'personality') // Already handled above
    .forEach(([name, data]) => {
      const sectionTitle = name.toUpperCase().replace(/-/g, ' ');
      sections.push(`${sectionTitle}:`);
      sections.push(yaml.dump(data, {
        indent: 2,
        lineWidth: -1,
        noRefs: true,
        sortKeys: false
      }));
    });

  return sections.join('\n').trim();
}

/**
 * Get the initial greeting message for the chatbot.
 * Uses personality.greetingMessage if available, otherwise generates a default.
 */
export function getGreetingMessage(): string {
  const configs = loadAllConfigs();
  const personality = configs.personality;
  const cv = configs.cv;

  // Use custom greeting if defined in personality config
  if (personality?.greetingMessage && cv?.basics?.name) {
    return personality.greetingMessage.replace('{name}', cv.basics.name);
  }

  // Default greeting
  const name = cv?.basics?.name || 'the developer';
  return `Hey! I'm ${name}'s AI assistant. Ask me anything about their work, skills, or projects!`;
}
