import { useState } from "react";
import WelcomeScreen from "./screens/WelcomeScreen";
import ProfilingScreen from "./screens/ProfilingScreen";
import ProfileResultScreen from "./screens/ProfileResultScreen";
import ProfileChoiceScreen from "./screens/ProfileChoiceScreen";
import EmotionSelectScreen from "./screens/EmotionSelectScreen";
import IntensityScreen from "./screens/IntensityScreen";
import SkillsScreen from "./screens/SkillsScreen";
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
  | "calendar";

export interface AppState {
  screen: Screen;
  profile: Profile;
  selectedEmotionId: string | null;
  intensity: number | null;
}

const STEP_MAP: Partial<Record<Screen, { current: number; total: number }>> = {
  "emotion-select": { current: 1, total: 3 },
  intensity: { current: 2, total: 3 },
  skills: { current: 3, total: 3 },
};

export default function App() {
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

  const handleProfileChoice = () => {
    navigate("profile-choice");
  };

  const handleProfileSelected = (profile: Profile) => {
    saveProfile(profile);
    navigate("emotion-select", { profile });
  };

  const steps = STEP_MAP[state.screen];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20">
      {state.screen === "welcome" && (
        <WelcomeScreen
          onStart={() => navigate("profiling")}
          onSkipProfiling={() => navigate("emotion-select")}
          onProfileChoice={handleProfileChoice}
          onCalendar={() => navigate("calendar")}
          profile={state.profile}
        />
      )}
      {state.screen === "profiling" && (
        <ProfilingScreen
          onComplete={handleProfileComplete}
          onBack={() => navigate("welcome")}
        />
      )}
      {state.screen === "profile-result" && (
        <ProfileResultScreen
          profile={state.profile}
          onContinue={() => navigate("emotion-select")}
          onRedo={() => navigate("profiling")}
        />
      )}
      {state.screen === "profile-choice" && (
        <ProfileChoiceScreen
          onSelect={handleProfileSelected}
          onBack={() => navigate("welcome")}
        />
      )}
      {state.screen === "emotion-select" && (
        <EmotionSelectScreen
          profile={state.profile}
          onSelect={(emotionId: string) => navigate("intensity", { selectedEmotionId: emotionId })}
          onBack={() => navigate(state.profile ? "profile-result" : "welcome")}
          onReprofiling={() => navigate("profiling")}
          onProfileChoice={handleProfileChoice}
        />
      )}
      {state.screen === "intensity" && state.selectedEmotionId && (
        <IntensityScreen
          emotionId={state.selectedEmotionId}
          currentStep={steps?.current ?? 2}
          totalSteps={steps?.total ?? 3}
          onSelect={(intensity: number) => navigate("skills", { intensity })}
          onBack={() => navigate("emotion-select")}
        />
      )}
      {state.screen === "calendar" && (
        <CalendarScreen onNavigate={(screen, params) => navigate(screen as Screen, params)} />
      )}
      {state.screen === "skills" &&
        state.selectedEmotionId &&
        state.intensity !== null && (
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
        )}
    </div>
  );
}