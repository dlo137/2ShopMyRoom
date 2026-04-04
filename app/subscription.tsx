import PaywallScreen from "@/components/paywall/PaywallScreen";
import { updateProfileSubscription } from "@/services/ProfileService";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "expo-router";

export default function Subscription() {
  const router = useRouter();
  const { isAnonymous } = useAuth();

  const handleSuccess = async (planId: string) => {
    await updateProfileSubscription(true, planId);
    // Pass flag so home layout can show the upgrade modal after landing
    router.replace(isAnonymous ? "/(home)/home?showUpgrade=true" : "/(home)/home");
  };

  const handleDismiss = async () => {
    await updateProfileSubscription(false);
    router.replace("/(home)/home");
  };

  return (
    <PaywallScreen
      onSuccess={handleSuccess}
      onDismiss={handleDismiss}
    />
  );
}
