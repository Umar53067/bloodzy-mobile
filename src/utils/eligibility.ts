export interface EligibilityParams {
  age: number;
  weight?: number;
  lastDonationDate?: string | null;
  lastSurgeryDate?: string | null;
  lastVaccineDate?: string | null;
  pregnant?: boolean;
  hasInfection?: boolean;
  hasHeartCondition?: boolean;
  hasAnemia?: boolean;
  systolicBp?: number;
  diastolicBp?: number;
  hemoglobin?: number;
  gender?: string;
}

export const ELIGIBILITY_CRITERIA = {
  MIN_AGE: 18,
  MAX_AGE: 65,
  MIN_WEIGHT_KG: 50,
  MIN_DAYS_BETWEEN_DONATIONS: 56, // 8 weeks standard gap
  MIN_DAYS_AFTER_SURGERY: 180,    // 6 months
  MIN_DAYS_AFTER_VACCINE: 14,     // 2 weeks
};

export const INELIGIBILITY_REASONS = {
  UNDER_AGE: "Must be at least 18 years old",
  OVER_AGE: "Must be under 65 years old",
  LOW_WEIGHT: `Must weigh at least ${ELIGIBILITY_CRITERIA.MIN_WEIGHT_KG} kg`,
  LOW_HEMOGLOBIN: "Hemoglobin levels are too low for donation",
  RECENT_DONATION: `Must wait ${ELIGIBILITY_CRITERIA.MIN_DAYS_BETWEEN_DONATIONS} days between donations`,
  RECENT_SURGERY: `Must wait ${ELIGIBILITY_CRITERIA.MIN_DAYS_AFTER_SURGERY} days after major surgery`,
  RECENT_VACCINE: `Must wait ${ELIGIBILITY_CRITERIA.MIN_DAYS_AFTER_VACCINE} days after vaccination`,
  PREGNANT: "Cannot donate while pregnant",
  INFECTIOUS_DISEASE: "Cannot donate with active infections",
  HEART_CONDITION: "Heart conditions prevent blood donation",
  ANEMIA: "Anemia prevents blood donation",
  BLOOD_PRESSURE: "Blood pressure is outside safe clinical ranges",
};

/**
 * Assess a donor's eligibility
 */
export function checkDonorEligibility(donor: EligibilityParams) {
  const reasons: string[] = [];
  const now = new Date();

  // Age checks
  if (donor.age < ELIGIBILITY_CRITERIA.MIN_AGE) {
    reasons.push(INELIGIBILITY_REASONS.UNDER_AGE);
  }
  if (donor.age > ELIGIBILITY_CRITERIA.MAX_AGE) {
    reasons.push(INELIGIBILITY_REASONS.OVER_AGE);
  }

  // Weight check
  if (donor.weight && donor.weight < ELIGIBILITY_CRITERIA.MIN_WEIGHT_KG) {
    reasons.push(INELIGIBILITY_REASONS.LOW_WEIGHT);
  }

  // Hemoglobin check
  if (donor.hemoglobin) {
    const minHemoglobin = donor.gender === "Female" ? 12.5 : 13.5;
    if (donor.hemoglobin < minHemoglobin) {
      reasons.push(INELIGIBILITY_REASONS.LOW_HEMOGLOBIN);
    }
  }

  // Last donation check
  if (donor.lastDonationDate) {
    const lastDate = new Date(donor.lastDonationDate);
    const diffTime = Math.abs(now.getTime() - lastDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < ELIGIBILITY_CRITERIA.MIN_DAYS_BETWEEN_DONATIONS) {
      reasons.push(INELIGIBILITY_REASONS.RECENT_DONATION);
    }
  }

  // Recent surgery check
  if (donor.lastSurgeryDate) {
    const surgeryDate = new Date(donor.lastSurgeryDate);
    const diffTime = Math.abs(now.getTime() - surgeryDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < ELIGIBILITY_CRITERIA.MIN_DAYS_AFTER_SURGERY) {
      reasons.push(INELIGIBILITY_REASONS.RECENT_SURGERY);
    }
  }

  // Recent vaccine check
  if (donor.lastVaccineDate) {
    const vaccineDate = new Date(donor.lastVaccineDate);
    const diffTime = Math.abs(now.getTime() - vaccineDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < ELIGIBILITY_CRITERIA.MIN_DAYS_AFTER_VACCINE) {
      reasons.push(INELIGIBILITY_REASONS.RECENT_VACCINE);
    }
  }

  // Clinical parameters
  if (donor.pregnant) reasons.push(INELIGIBILITY_REASONS.PREGNANT);
  if (donor.hasInfection) reasons.push(INELIGIBILITY_REASONS.INFECTIOUS_DISEASE);
  if (donor.hasHeartCondition) reasons.push(INELIGIBILITY_REASONS.HEART_CONDITION);
  if (donor.hasAnemia) reasons.push(INELIGIBILITY_REASONS.ANEMIA);

  // Blood pressure check
  if (donor.systolicBp && donor.diastolicBp) {
    if (
      donor.systolicBp > 180 ||
      donor.diastolicBp > 110 ||
      donor.systolicBp < 90 ||
      donor.diastolicBp < 60
    ) {
      reasons.push(INELIGIBILITY_REASONS.BLOOD_PRESSURE);
    }
  }

  const eligible = reasons.length === 0;

  // Next eligible date
  let nextEligibleDate: Date | null = null;
  let daysRemaining = 0;

  if (donor.lastDonationDate) {
    const lastDate = new Date(donor.lastDonationDate);
    nextEligibleDate = new Date(
      lastDate.getTime() +
        ELIGIBILITY_CRITERIA.MIN_DAYS_BETWEEN_DONATIONS * 24 * 60 * 60 * 1000
    );
    
    const diffTime = nextEligibleDate.getTime() - now.getTime();
    daysRemaining = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  }

  return {
    eligible,
    reasons,
    nextEligibleDate,
    daysRemaining,
  };
}
