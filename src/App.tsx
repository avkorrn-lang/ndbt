import { useState } from "react";
import WelcomeScreen from "./screens/WelcomeScreen";
import ProfilingScreen from "./screens/ProfilingScreen";
import ProfileResultScreen from "./screens/ProfileResultScreen";
import EmotionSelectScreen from "./screens/EmotionSelectScreen";
import IntensityScreen from "./screens/IntensityScreen";
import SkillsScreen from "./screens/SkillsScreen";
import { Profile } from "./data/dbtData";

export type Screen =
  | "welcome"
  | "profiling"
  | "profile-result"
  | "emotion-select"
  | "intensity"
  | "skills";

export interface AppState {
  screen: Screen;
  profile: Profile;
  selectedEmotionId: string | null;
  intensity: number | null;
}

export default function App() {
  const [state, setState] = useState<AppState>({
    screen: "welcome",
    profile: null,
    selectedEmotionId: null,
    intensity: null,
  });

  const navigate = (screen: Screen, updates?: Partial<AppState>) => {
    setState((prev) => ({ ...prev, screen, ...updates }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20">
      {state.screen === "welcome" && (
        <WelcomeScreen
          onStart={() => navigate("profiling")}
          onSkipProfiling={() => navigate("emotion-select")}
          profile={state.profile}
        />
      )}
      {state.screen === "profiling" && (
        <ProfilingScreen
          onComplete={(profile: Profile) => navigate("profile-result", { profile })}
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
      {state.screen === "emotion-select" && (
        <EmotionSelectScreen
          profile={state.profile}
          onSelect={(emotionId: string) => navigate("intensity", { selectedEmotionId: emotionId })}
          onBack={() => navigate(state.profile ? "profile-result" : "welcome")}
          onReprofiling={() => navigate("profiling")}
        />
      )}
      {state.screen === "intensity" && state.selectedEmotionId && (
        <IntensityScreen
          emotionId={state.selectedEmotionId}
          profile={state.profile}
          onSelect={(intensity: number) => navigate("skills", { intensity })}
          onBack={() => navigate("emotion-select")}
        />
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
          />
        )}
    </div>
  );
}
