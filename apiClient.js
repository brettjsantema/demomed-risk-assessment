import 'dotenv/config';

const BASE_URL = 'https://assessment.ksensetech.com/api';
const API_KEY = process.env.DEMO_MED_API_KEY;

if (!API_KEY) throw new Error('Missing DEMO_MED_API_KEY');

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Fetch with retry and exponential backoff
 */
async function fetchWithRetry(url, options = {}, retries = 3, backoff = 500) {
  try {
    const response = await fetch(url, options);

    if ([429, 500, 503].includes(response.status)) {
      throw new Error(`HTTP ${response.status}`);
    }

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return await response.json();
  } catch (err) {
    if (retries > 0) {
      await sleep(backoff);
      return fetchWithRetry(url, options, retries - 1, backoff * 1.5);
    }
    throw err;
  }
}

/**
 * Fetch patients with optional page & limit
 */
export async function fetchPatients({ page = 1, limit = 10 } = {}) {
  const url = `${BASE_URL}/patients?page=${page}&limit=${limit}`;
  return fetchWithRetry(url, {
    headers: { 'x-api-key': API_KEY },
  });
}

export async function submitAnswer(solution, retries = 3, backoff = 500) {
    const url = `${BASE_URL}/submit-assessment`;
    try {
      const response = await fetchWithRetry(url, {
        method: 'POST',
        headers: {
          'x-api-key': API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(solution),
      }, retries, backoff);
  
      return response;
    } catch (err) {
      console.error('Failed to submit answer:', err.message);
      throw err;
    }
  }
  