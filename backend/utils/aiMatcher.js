/**
 * AI Matching Engine
 * Computes a weighted match score between a Candidate Profile and a Job Posting
 */

export const calculateMatchScore = (candidateProfile, job) => {
  if (!candidateProfile || !job) {
    return {
      totalScore: 0,
      breakdown: { skillScore: 0, experienceScore: 0, preferenceScore: 0 },
      matchedSkills: [],
      missingSkills: job?.skillsRequired || [],
    };
  }

  // 1. Skill Matching (Weight: 60%)
  const candidateSkills = (candidateProfile.skills || []).map((s) =>
    (typeof s === 'string' ? s : s.name).toLowerCase().trim()
  );
  const requiredSkills = (job.skillsRequired || []).map((s) => s.toLowerCase().trim());

  let matchedSkills = [];
  let missingSkills = [];

  if (requiredSkills.length > 0) {
    requiredSkills.forEach((reqSkill) => {
      const isMatch = candidateSkills.some(
        (candSkill) => candSkill.includes(reqSkill) || reqSkill.includes(candSkill)
      );
      if (isMatch) {
        matchedSkills.push(reqSkill);
      } else {
        missingSkills.push(reqSkill);
      }
    });
  }

  const skillMatchRatio =
    requiredSkills.length > 0 ? matchedSkills.length / requiredSkills.length : 1;
  const skillScore = Math.round(skillMatchRatio * 60);

  // 2. Experience Matching (Weight: 25%)
  const expWeights = {
    Fresher: 0,
    Junior: 1,
    'Mid-Level': 3,
    Senior: 5,
    Lead: 8,
  };

  const candidateExpCount = (candidateProfile.experience || []).length;
  const requiredExpWeight = expWeights[job.experienceLevel] || 0;

  let experienceScore = 25;
  if (requiredExpWeight > 0) {
    const ratio = Math.min(candidateExpCount / requiredExpWeight, 1);
    experienceScore = Math.round(ratio * 25);
  }

  // 3. Preferences & Location Matching (Weight: 15%)
  let preferenceScore = 0;

  // Remote / Location check
  if (
    job.location?.isRemote ||
    candidateProfile.isRemotePreferred ||
    (candidateProfile.location?.city &&
      job.location?.city &&
      candidateProfile.location.city.toLowerCase() === job.location.city.toLowerCase())
  ) {
    preferenceScore += 10;
  }

  // Job Type match
  if (
    candidateProfile.preferredJobType === 'Any' ||
    candidateProfile.preferredJobType === job.jobType
  ) {
    preferenceScore += 5;
  }

  // Total Score Calculation (Max 100)
  const totalScore = Math.min(skillScore + experienceScore + preferenceScore, 100);

  return {
    totalScore,
    breakdown: {
      skillScore,
      experienceScore,
      preferenceScore,
    },
    matchedSkills,
    missingSkills,
  };
};