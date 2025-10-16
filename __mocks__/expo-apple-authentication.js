export const AppleAuthentication = {
  isAvailableAsync: jest.fn(() => Promise.resolve(true)),
  signInAsync: jest.fn(() => Promise.resolve({
    user: 'test-user',
    fullName: { givenName: 'Test', familyName: 'User' },
    email: 'test@example.com',
    identityToken: 'mock-token',
    authorizationCode: 'mock-code',
  })),
  getCredentialStateAsync: jest.fn(() => Promise.resolve('authorized')),
};

export default AppleAuthentication;
