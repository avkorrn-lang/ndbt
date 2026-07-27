import { useState } from "react";
import { useTheme } from "./hooks/useTheme";
import Layout from "./components/layout/Layout";
import WelcomeScreen from "./screens/WelcomeScreen";
import ProfilingScreen from "./screens/ProfilingScreen";
import ProfileResultScreen from "./screens/ProfileResultScreen";
import ProfileChoiceScreen from "./screens/ProfileChoiceScreen";
import EmotionSelectScreen from "./screens/EmotionSelectScreen";
import IntensityScreen from "./screens/IntensityScreen";
import SkillsScreen from "./screens/SkillsScreen";
import SkillsLibraryScreen from "./screens/SkillsLibraryScreen";
import CalendarScreen from "./screens/CalendarScreen";
import { Profile } from "./data/dbtData";

const STORAGE_KEY = "dbt_profile";

function loadProfile(): Profile {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "impulsive" || saved === "hypercontrol") return saved;
  } catch {}
  return null;
}

function saveProfile(profile: Profile) {
  try {
    if (profile) {
      localStorage.setItem(STORAGE_KEY, profile);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {}
}

export type Screen =
  | "welcome"
  | "profiling"
  | "profile-result"
  | "profile-choice"
  | "emotion-select"
  | "intensity"
  | "skills"
  | "skills-library"
  | "calendar";

export interface AppState {
  screen: Screen;
  profile: Profile;
  selectedEmotionId: string | null;
  intensity: number | null;
}

export default function App() {
  const { theme, toggleTheme } = useTheme();

  const [state, setState] = useState<AppState>({
    screen: "welcome",
    profile: loadProfile(),
    selectedEmotionId: null,
    intensity: null,
  });

  const navigate = (screen: Screen, updates?: Partial<AppState>) => {
    setState((prev) => ({ ...prev, screen, ...updates }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleProfileComplete = (profile: Profile) => {
    saveProfile(profile);
    navigate("profile-result", { profile });
  };

  const handleProfileSelected = (profile: Profile) => {
    saveProfile(profile);
    navigate("emotion-select", { profile });
  };

  const renderScreen = () => {
    switch (state.screen) {
      case "welcome":
        return (
          <WelcomeScreen
            onStart={() => navigate("profiling")}
            onSkipProfiling={() => navigate("emotion-select")}
            onProfileChoice={() => navigate("profile-choice")}
            onCalendar={() => navigate("calendar")}
            profile={state.profile}
          />
        );
      case "profiling":
        return (
          <ProfilingScreen
            onComplete={handleProfileComplete}
            onBack={() => navigate("welcome")}
          />
        );
      case "profile-result":
        return (
          <ProfileResultScreen
            profile={state.profile}
            onContinue={() => navigate("emotion-select")}
            onRedo={() => navigate("profiling")}
          />
        );
      case "profile-choice":
        return (
          <ProfileChoiceScreen
            onSelect={handleProfileSelected}
            onBack={() => navigate("welcome")}
          />
        );
      case "emotion-select":
        return (
          <EmotionSelectScreen
            profile={state.profile}
            onSelect={(emotionId: string) => navigate("intensity", { selectedEmotionId: emotionId })}
            onBack={() => navigate(state.profile ? "profile-result" : "welcome")}
            onReprofiling={() => navigate("profiling")}
            onProfileChoice={() => navigate("profile-choice")}
          />
        );
      case "intensity":
        if (!state.selectedEmotionId) return null;
        return (
          <IntensityScreen
            emotionId={state.selectedEmotionId}
            currentStep={2}
            totalSteps={3}
            onSelect={(intensity: number) => navigate("skills", { intensity })}
            onBack={() => navigate("emotion-select")}
          />
        );
      case "skills":
        if (!state.selectedEmotionId || state.intensity === null) return null;
        return (
          <SkillsScreen
            emotionId={state.selectedEmotionId}
            intensity={state.intensity}
            profile={state.profile}
            onBack={() => navigate("intensity")}
            onNewSession={() =>
              navigate("emotion-select", { selectedEmotionId: null, intensity: null })
            }
            onHome={() =>
              navigate("welcome", { selectedEmotionId: null, intensity: null })
            }
            onCalendar={() => navigate("calendar")}
          />
        );
      case "skills-library":
        return <SkillsLibraryScreen />;
      case "calendar":
        return (
          <CalendarScreen onNavigate={(s, params) => navigate(s as Screen, params)} />
        );
      default:
        return null;
    }
  };

  return (
    <Layout
      currentScreen={state.screen}
      onNavigate={(s) => navigate(s as Screen)}
      theme={theme}
      onToggleTheme={toggleTheme}
    >
      {renderScreen()}
    </Layout>
  );
}