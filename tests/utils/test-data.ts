/**
 * Test Data Utilities
 * 
 * Generates unique test data for each test run.
 * Provides dynamic data generation to avoid test collisions.
 */

/** Valid SauceDemo credentials */
export const USERS = {
  STANDARD: { username: 'standard_user', password: 'secret_sauce' },
  LOCKED_OUT: { username: 'locked_out_user', password: 'secret_sauce' },
  PROBLEM: { username: 'problem_user', password: 'secret_sauce' },
  PERFORMANCE_GLITCH: { username: 'performance_glitch_user', password: 'secret_sauce' },
  ERROR: { username: 'error_user', password: 'secret_sauce' },
  VISUAL: { username: 'visual_user', password: 'secret_sauce' },
} as const;

/**
 * Generates a unique first name with timestamp suffix.
 * Example: "John_1719580123"
 */
export function generateFirstName(): string {
  const names = ['John', 'Jane', 'Alex', 'Sam', 'Chris', 'Taylor', 'Morgan', 'Jordan'];
  const randomName = names[Math.floor(Math.random() * names.length)];
  return `${randomName}_${Date.now().toString().slice(-10)}`;
}

/**
 * Generates a unique last name.
 * Example: "Doe_a3f"
 */
export function generateLastName(): string {
  const names = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Davis', 'Miller'];
  const randomName = names[Math.floor(Math.random() * names.length)];
  const suffix = Math.random().toString(36).substring(2, 5);
  return `${randomName}_${suffix}`;
}

/**
 * Generates a random 5-digit zip code.
 * Example: "90210"
 */
export function generateZipCode(): string {
  return Math.floor(10000 + Math.random() * 90000).toString();
}

/**
 * Checkout info bundle for form filling.
 */
export function generateCheckoutInfo() {
  return {
    firstName: generateFirstName(),
    lastName: generateLastName(),
    zipCode: generateZipCode(),
  };
}
