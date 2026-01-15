const AppleAuthentication = {
  isAvailableAsync: jest.fn(() => Promise.resolve(true)),
  signInAsync: jest.fn(() => Promise.resolve({
    user: 'test-user',
    fullName: { givenName: 'Test', familyName: 'User' },
    email: 'test@example.com',
    identityToken: 'mock-token',
    authorizationCode: 'mock-code',
  })),
  getCredentialStateAsync: jest.fn(() => Promise.resolve('authorized')),
  AppleAuthenticationButton: jest.fn(() => null),
  AppleAuthenticationButtonType: {
    SIGN_IN: 'SIGN_IN',
    SIGN_UP: 'SIGN_UP',
    CONTINUE: 'CONTINUE',
  },
  AppleAuthenticationButtonStyle: {
    BLACK: 'BLACK',
    WHITE: 'WHITE',
    WHITE_OUTLINE: 'WHITE_OUTLINE',
  },
};

module.exports = AppleAuthentication;
module.exports.AppleAuthentication = AppleAuthentication;
module.exports.default = AppleAuthentication;
