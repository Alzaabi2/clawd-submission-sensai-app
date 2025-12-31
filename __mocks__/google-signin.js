const GoogleSignin = {
  configure: jest.fn(),
  hasPlayServices: jest.fn(() => Promise.resolve(true)),
  signIn: jest.fn(() => Promise.resolve({
    user: {
      id: 'test-user-id',
      name: 'Test User',
      email: 'test@example.com',
      photo: 'https://example.com/photo.jpg',
    },
    idToken: 'mock-id-token',
    serverAuthCode: 'mock-server-auth-code',
  })),
  signOut: jest.fn(() => Promise.resolve()),
  isSignedIn: jest.fn(() => Promise.resolve(false)),
  getCurrentUser: jest.fn(() => Promise.resolve(null)),
  revokeAccess: jest.fn(() => Promise.resolve()),
};

const statusCodes = {
  SIGN_IN_CANCELLED: 'SIGN_IN_CANCELLED',
  IN_PROGRESS: 'IN_PROGRESS',
  PLAY_SERVICES_NOT_AVAILABLE: 'PLAY_SERVICES_NOT_AVAILABLE',
};

const GoogleSigninButton = jest.fn(() => null);
GoogleSigninButton.Size = {
  Standard: 'standard',
  Wide: 'wide',
  Icon: 'icon',
};
GoogleSigninButton.Color = {
  Dark: 'dark',
  Light: 'light',
};

module.exports = GoogleSignin;
module.exports.GoogleSignin = GoogleSignin;
module.exports.statusCodes = statusCodes;
module.exports.GoogleSigninButton = GoogleSigninButton;
module.exports.default = GoogleSignin;