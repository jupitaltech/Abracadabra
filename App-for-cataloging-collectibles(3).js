import { useStripe } from '@stripe/stripe-react-native';
import { Alert } from 'react-native';

export const useWizardCheckout = () => {
  const { initPaymentSheet, presentPaymentSheet } = useStripe();

  const subscribe = async () => {
    // Call your backend to create subscription + return clientSecret
    // For test: use Stripe test mode + price_1234 from your dashboard
    const { error } = await initPaymentSheet({
      merchantDisplayName: 'ABRACADABRA',
      paymentIntentClientSecret: 'pi_test_secret_replace_with_backend_call',
    });
    
    if (error) return Alert.alert('Error', error.message);
    
    const { error: paymentError } = await presentPaymentSheet();
    if (paymentError) Alert.alert('Error', paymentError.message);
    else Alert.alert('Success', 'Welcome to Wizard! Unlimited scans unlocked.');
  };

  return { subscribe };
};