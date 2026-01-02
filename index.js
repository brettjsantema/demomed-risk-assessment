import { fetchPatients, submitAnswer } from './apiClient.js';
import { generateRiskReport } from './riskScoring.js';

async function main() {
    const allPatients = [];
    const limit = 20;
    let page = 1;
    let hasNext = true;

    while (hasNext) {
        try {
          const response = await fetchPatients({ page, limit });
          if (response?.data && Array.isArray(response.data)) {
            allPatients.push(...response.data);
          } else {
            console.warn(`Page ${page} returned invalid data, skipping...`);
          }
    
          hasNext = response.pagination?.hasNext || false;
          page += 1;
        } catch (err) {
          console.error(`Error fetching page ${page}:`, err.message);
          hasNext = false;
        }
      }

    // Debug: Print all patients
    console.log(`Total patients fetched: ${allPatients.length}`);
    //console.log(JSON.stringify(allPatients, null, 2));

    // Generate the risk report JSON
    const solution = generateRiskReport(allPatients);
    console.log('Generated solution:', solution);

    // Submit answer
    // if (allPatients.length >= 47) {
    //     try {
    //         const result = await submitAnswer(solution);
    //         console.log('Submission result:', result);
    //     } catch (err) {
    //         console.error('Submission failed:', err.message);
    //     }
    // }
}

main().catch((err) => {
    console.error('Error running script:', err.message);
});