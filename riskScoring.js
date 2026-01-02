/**
 * @param {Array<Object>} patients
 * @returns {{
*   high_risk_patients: string[],
*   fever_patients: string[],
*   data_quality_issues: string[]
* }}
*/
export function generateRiskReport(patients = []) {
    const highRiskPatients = new Set();
    const feverPatients = new Set();
    const dataQualityIssues = new Set();

    for (const patient of patients) {
        const patientId = patient?.patient_id;
        if (!patientId) continue;

        const { score, hasDataIssue, hasFever } = scorePatient(patient);

        if (score >= 4) {
            highRiskPatients.add(patientId);
        }

        if (hasFever) {
            feverPatients.add(patientId);
        }

        if (hasDataIssue) {
            dataQualityIssues.add(patientId);
        }
    }

    return {
        high_risk_patients: [...highRiskPatients],
        fever_patients: [...feverPatients],
        data_quality_issues: [...dataQualityIssues],
    };
}

function scorePatient(patient) {
    const bpResult = scoreBloodPressure(patient.blood_pressure);
    const tempResult = scoreTemperature(patient.temperature);
    const ageResult = scoreAge(patient.age);

    const totalScore =
        bpResult.score + tempResult.score + ageResult.score;

    const hasDataIssue =
        bpResult.invalid || tempResult.invalid || ageResult.invalid;

    return {
        score: totalScore,
        hasFever: tempResult.hasFever,
        hasDataIssue,
    };
}

function scoreBloodPressure(bp) {
    if (!bp || typeof bp !== 'string') {
        return { score: 0, invalid: true };
    }

    const [systolicStr, diastolicStr] = bp.split('/');

    // Reject missing or empty parts BEFORE casting
    if (!systolicStr || !diastolicStr) {
        return { score: 0, invalid: true };
    }

    const systolic = Number(systolicStr);
    const diastolic = Number(diastolicStr);

    // Reject non-numeric values
    if (!Number.isFinite(systolic) || !Number.isFinite(diastolic)) {
        return { score: 0, invalid: true };
    }

    // Stage 2
    if (systolic >= 140 || diastolic >= 90) {
        return { score: 3, invalid: false };
    }

    // Stage 1
    if (
        (systolic >= 130 && systolic <= 139) ||
        (diastolic >= 80 && diastolic <= 89)
    ) {
        return { score: 2, invalid: false };
    }

    // Elevated
    if (systolic >= 120 && systolic <= 129 && diastolic < 80) {
        return { score: 1, invalid: false };
    }

    // Normal
    if (systolic < 120 && diastolic < 80) {
        return { score: 0, invalid: false };
    }

    return { score: 0, invalid: true };
}

function scoreTemperature(temp) {
    // Reject null/undefined/empty
    if (temp === null || temp === undefined || temp === "") {
        return { score: 0, hasFever: false, invalid: true };
    }

    // Convert to number
    const temperature = Number(temp);

    // Reject non-numeric
    if (!Number.isFinite(temperature)) {
        return { score: 0, hasFever: false, invalid: true };
    }

    if (temperature >= 101.0) {
        return { score: 2, hasFever: true, invalid: false };
    }

    if (temperature >= 99.6 && temperature <= 100.9) {
        return { score: 1, hasFever: true, invalid: false };
    }

    if (temperature <= 99.5) {
        return { score: 0, hasFever: false, invalid: false };
    }

    return { score: 0, hasFever: false, invalid: true };
}

function scoreAge(age) {
    // Reject null/undefined/empty
    if (age === null || age === undefined || age === "") {
        return { score: 0, invalid: true };
    }

    // Convert to number
    const numericAge = Number(age);

    // Reject non-numeric
    if (!Number.isFinite(age)) {
        return { score: 0, invalid: true };
    }


    if (numericAge > 65) {
        return { score: 2, invalid: false };
    }

    if (numericAge >= 40) {
        return { score: 1, invalid: false };
    }
    else return { score: 0, invalid: false };
}