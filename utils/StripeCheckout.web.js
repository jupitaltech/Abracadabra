// Web build shim: @stripe/stripe-react-native is a native-only module and
// cannot be bundled for web. Metro resolves this .web.js variant on web.
// Checkout is not available in the web preview — it says so plainly instead
// of faking a payment flow. Native builds use StripeCheckout.js.
import { Alert } from 'react-native';

export const useWizardCheckout = () => {
  const subscribe = async () => {
    Alert.alert(
      'Not available on web',
      'Checkout is only available in the mobile app. This web build is a preview.'
    );
  };

  return { subscribe };
};
