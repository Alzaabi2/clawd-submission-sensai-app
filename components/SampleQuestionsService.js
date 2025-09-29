/**
 * Sample Questions Service Module
 * Handles sample questions data and selection logic
 */

// Import questions from JSON file
import SAMPLE_QUESTIONS from '../assets/files/all_sample_questions.json';

export class SampleQuestionsService {
  /**
   * Gets a random selection of sample questions
   * @param {number} count - Number of questions to return (default: 3)
   * @returns {string[]} - Array of random sample questions
   */
  static getRandomSampleQuestions(count = 3) {
    const shuffled = [...SAMPLE_QUESTIONS].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }

  /**
   * Gets all available sample questions
   * @returns {string[]} - Array of all sample questions
   */
  static getAllSampleQuestions() {
    return [...SAMPLE_QUESTIONS];
  }

  /**
   * Gets the total count of available sample questions
   * @returns {number} - Total number of sample questions
   */
  static getSampleQuestionsCount() {
    return SAMPLE_QUESTIONS.length;
  }
}
