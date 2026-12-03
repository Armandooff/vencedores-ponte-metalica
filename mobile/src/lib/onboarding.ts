import AsyncStorage from "@react-native-async-storage/async-storage";

const CHAVE_INTRO = "@vencedores/onboarding:v1";

export async function onboardingJaVisto(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(CHAVE_INTRO)) === "1";
  } catch {
    return false;
  }
}

export async function marcarOnboardingVisto(): Promise<void> {
  try {
    await AsyncStorage.setItem(CHAVE_INTRO, "1");
  } catch {
    // A introdução pode reaparecer se o armazenamento falhar.
  }
}
