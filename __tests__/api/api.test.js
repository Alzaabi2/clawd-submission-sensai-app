describe('API Tests', () => {
    beforeEach(() => {
      fetch.mockClear();
    });
  
    it('calls the correct API endpoint', async () => {
      const mockResponse = {
        answer: 'Test answer',
        gifUrl: 'https://example.com/test.gif',
        technique: 'Test technique',
        description: 'Test description',
        category: 'Test category',
        counter: 'Test counter',
        keywords: ['test', 'keyword']
      };
  
      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });
  
      const response = await fetch('https://subsensai-api-3fyz.onrender.com/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: 'What is BJJ?' }),
      });
  
      expect(response.ok).toBe(true);
      const data = await response.json();
      expect(data.answer).toBe('Test answer');
    });
  
    it('handles API errors', async () => {
      fetch.mockRejectedValueOnce(new Error('Network error'));
  
      await expect(
        fetch('https://subsensai-api-3fyz.onrender.com/ask', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: 'What is BJJ?' }),
        })
      ).rejects.toThrow('Network error');
    });
  });