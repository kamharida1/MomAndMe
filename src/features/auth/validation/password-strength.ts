export type PasswordStrengthLevel = 'weak' | 'fair' | 'good' | 'strong';

export interface PasswordStrength {
  level: PasswordStrengthLevel;
  score: number;
  label: string;
  percent: number;
}

export function getPasswordStrength(password: string): PasswordStrength {
  if (!password) {
    return { level: 'weak', score: 0, label: 'Enter a password', percent: 0 };
  }

  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  const percent = Math.min(100, (score / 5) * 100);

  if (score <= 1) return { level: 'weak', score, label: 'Weak', percent };
  if (score === 2) return { level: 'fair', score, label: 'Fair', percent };
  if (score === 3) return { level: 'good', score, label: 'Good', percent };
  return { level: 'strong', score, label: 'Strong', percent };
}

export function isPasswordStrongEnough(password: string): boolean {
  return password.length >= 8 && getPasswordStrength(password).score >= 2;
}

export function passwordsMatch(password: string, confirm: string): boolean {
  return password.length > 0 && password === confirm;
}
