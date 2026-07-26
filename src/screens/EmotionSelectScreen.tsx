import { emotions, Profile, getProfileLabel } from "../data/dbtData";

interface Props {
  profile: Profile;
  onSelect: (emotionId: string) => void;
  onBack: () => void;
  onReprofiling: () => void;
  onProfileChoice: () => void;
}

export default function EmotionSelectScreen({
  profile,
  onSelect,
  onBack,
  onReprofiling,
  onProfileChoice,
}: Props) {
  const primaryEmotions = emotions.filter((e) => e.category === "primary");
  const secondaryEmotions = emotions.filter((e) => e.category === "secondary");

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-10">
      <div className="max-w-lg w-full space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors flex-shrink-0"
          >
            ←
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Что вы сейчас чувствуете?</h1>
            <p className="text-sm text-slate-500">Выберите ближайшую эмоцию</p>
          </div>
        </div>

        {/* Profile badge */}
        {profile ? (
          <div className="flex items-center justify-between bg-white/80 border border-slate-200 rounded-xl px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-lg">{profile === "impulsive" ? "🌊" : "🏔️"}</span>
              <span className="text-sm font-medium text-slate-700">
                {getProfileLabel(profile)}
              </span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={onProfileChoice}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
              >
                Вручную
              </button>
              <button
                onClick={onReprofiling}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
              >
                Пройти заново
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
            <p className="text-sm text-amber-700">
              Профиль не определён — рекомендации будут общими
            </p>
            <button
              onClick={onReprofiling}
              className="text-xs text-amber-800 font-semibold underline hover:no-underline"
            >
              Пройти
            </button>
          </div>
        )}

        {/* Primary emotions */}
        <div className="space-y-3">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-1">
            Основные эмоции
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {primaryEmotions.map((emotion) => (
              <EmotionCard
                key={emotion.id}
                emotion={emotion}
                onClick={() => onSelect(emotion.id)}
              />
            ))}
          </div>
        </div>

        {/* Secondary emotions */}
        <div className="space-y-3">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-1">
            Вторичные состояния
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {secondaryEmotions.map((emotion) => (
              <EmotionCard
                key={emotion.id}
                emotion={emotion}
                onClick={() => onSelect(emotion.id)}
              />
            ))}
          </div>
        </div>

        {/* Tip */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800">
          <span className="font-semibold">💡 Совет:</span> Если чувствуете несколько эмоций
          одновременно — выберите самую сильную прямо сейчас.
        </div>
      </div>
    </div>
  );
}

function EmotionCard({
  emotion,
  onClick,
}: {
  emotion: (typeof emotions)[0];
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`${emotion.color} border-2 rounded-2xl p-4 flex flex-col items-center gap-2 hover:scale-[1.03] active:scale-[0.97] transition-all duration-150 shadow-sm hover:shadow-md`}
    >
      <span className="text-3xl">{emotion.emoji}</span>
      <span className="text-sm font-semibold text-center leading-tight">{emotion.name}</span>
    </button>
  );
}
