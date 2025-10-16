// import 'expo-dev-client';
import { registerRootComponent } from 'expo';
import App from './App';

// Add error boundary to catch initialization errors
console.log('Starting app registration...');

try {
  registerRootComponent(App);
  console.log('App registered successfully');
} catch (error) {
  console.error('Error registering app:', error);
}