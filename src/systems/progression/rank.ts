export const EXPERIENCE_PER_RANK = 50;

export function getRankForExperience(experience: number): number {
  return 1 + Math.floor(Math.max(0, experience) / EXPERIENCE_PER_RANK);
}
