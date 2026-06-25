/**
 * Deterministic skill match (no external AI). O(n) over skills with normalized sets.
 */
export function computeJobSkillMatch(input: {
  requiredSkills: string[];
  seekerSkills: string[];
}): {
  matchPercent: number;
  matchedSkills: string[];
  missingSkills: string[];
} {
  const norm = (s: string) => s.trim().toLowerCase();
  const required = [...new Set(input.requiredSkills.map(norm).filter(Boolean))];
  const seekerSet = new Set(input.seekerSkills.map(norm).filter(Boolean));

  if (required.length === 0) {
    return {
      matchPercent: 100,
      matchedSkills: [],
      missingSkills: [],
    };
  }

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const r of required) {
    if (seekerSet.has(r)) {
      matchedSkills.push(r);
    } else {
      missingSkills.push(r);
    }
  }

  const matchPercent = Math.round(
    (matchedSkills.length / required.length) * 100
  );

  return { matchPercent, matchedSkills, missingSkills };
}
