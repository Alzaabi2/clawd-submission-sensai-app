/**
 * Sample Questions Service Module
 * Handles sample questions data and selection logic
 */

export class SampleQuestionsService {
  static questions = [];
  static isLoaded = false;
  static isLoading = false;

  // Replace with YOUR Supabase Storage URL from Step 4
  static QUESTIONS_URL = 'https://igdfgdojaeisnvlcbfrz.supabase.co/storage/v1/object/public/Sample-questions/all_sample_questions.json';

  /**
   * Initialize and load questions from Supabase Storage
   * Call this once when your app starts
   */
  static async initialize() {
    if (this.isLoaded || this.isLoading) return;

    this.isLoading = true;
    try {
      console.log('Loading questions from Supabase...');
      const response = await fetch(this.QUESTIONS_URL);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      this.questions = await response.json();
      this.isLoaded = true;
      console.log(`✅ Loaded ${this.questions.length} questions from Supabase`);
    } catch (error) {
      console.error('❌ Failed to load questions:', error);
      this.questions = [];
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * Gets a random selection of sample questions
   * @param {number} count - Number of questions to return (default: 3)
   * @returns {string[]} - Array of random sample questions
   */
  static getRandomSampleQuestions(count = 3) {
    const shuffled = [...this.questions].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }

  /**
   * Gets all available sample questions
   * @returns {string[]} - Array of all sample questions
   */
  static getAllSampleQuestions() {
    return [...this.questions];
  }

  /**
   * Gets the total count of available sample questions
   * @returns {number} - Total number of sample questions
   */
  static getSampleQuestionsCount() {
    return this.questions.length;
  }

  /**
   * Search questions by text (for autocomplete)
   * @param {string} query - Search query
   * @param {number} limit - Max results to return
   * @returns {string[]} - Matching questions
   */
  static searchQuestions(query, limit = 10) {
    if (!query || query.trim() === '') return [];

    const searchTerm = query.toLowerCase();
    return this.questions
      .filter(q => q.toLowerCase().includes(searchTerm))
      .slice(0, limit);
  }

  /**
   * Gets fundamental BJJ questions
   * @returns {string[]} - Array of fundamental questions
   */
  static getFundamentalQuestions() {
    return [
      "What is leverage?",
      "What is base?",
      "What is posture?",
      "What is connection?",
      "What are frames?"
    ];
  }
}
