const mockPurchases = {
  configure: jest.fn(() => Promise.resolve()),
  getOfferings: jest.fn(() => Promise.resolve({
    current: null,
    all: {}
  })),
  getCustomerInfo: jest.fn(() => Promise.resolve({
    activeSubscriptions: [],
    allPurchaseDates: {},
    entitlements: {
      active: {},
      all: {}
    }
  })),
  purchasePackage: jest.fn(() => Promise.resolve({
    customerInfo: {
      activeSubscriptions: [],
      allPurchaseDates: {},
      entitlements: {
        active: {},
        all: {}
      }
    }
  })),
  restorePurchases: jest.fn(() => Promise.resolve({
    activeSubscriptions: [],
    allPurchaseDates: {},
    entitlements: {
      active: {},
      all: {}
    }
  })),
  logIn: jest.fn(() => Promise.resolve({
    customerInfo: {
      activeSubscriptions: [],
      allPurchaseDates: {},
      entitlements: {
        active: {},
        all: {}
      }
    }
  })),
  logOut: jest.fn(() => Promise.resolve({
    activeSubscriptions: [],
    allPurchaseDates: {},
    entitlements: {
      active: {},
      all: {}
    }
  })),
  setAttributes: jest.fn(() => Promise.resolve()),
  setEmail: jest.fn(() => Promise.resolve()),
  setPhoneNumber: jest.fn(() => Promise.resolve()),
  setDisplayName: jest.fn(() => Promise.resolve()),
  addAttributionData: jest.fn(() => Promise.resolve()),
  setDebugLogsEnabled: jest.fn(),
  isAnonymous: jest.fn(() => true),
  getAppUserId: jest.fn(() => 'anonymous'),
  isSandbox: jest.fn(() => false),
  close: jest.fn(() => Promise.resolve()),
  onAuthStateChange: jest.fn(() => ({ data: { subscription: { unsubscribe: jest.fn() } } })),
};

export default mockPurchases;
