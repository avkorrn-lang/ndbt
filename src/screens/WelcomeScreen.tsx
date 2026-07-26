import { Profile, getProfileLabel, emotions } from "../data/dbtData";
import { getLastSession } from "../utils/sessionStore";

interface Props {
  onStart: () => void;
  onSkipProfiling: () => void;
  onProfileChoice: () => void;
  onCalendar: () => void;
  profile: Profile;
}

export default function WelcomeScreen({ onStart, onSkipProfiling, onProfileChoice, onCalendar, profile }: Props) {
  const lastSession = getLastSession();
  const lastEmotion = lastSession ? emotions.find((e) => e.id === lastSession.emotionId) : null;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="max-w-lg w-full space-y-8 text-center">
        {/* Logo */}
        <div className="flex flex-col items-center gap-4">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-xl shadow-indigo-200">
            <span className="text-4xl">🧭</span>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
              ДБТ Навигатор
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Диалектическая поведенческая терапия
            </p>
          </div>
        </div>

        {/* Calendar Button */}
        <button
          onClick={onCalendar}
          className="w-full bg-white text-indigo-600 font-medium py-3.5 px-6 rounded-2xl border border-indigo-200 hover:bg-indigo-50 hover:border-indigo-300 active:scale-[0.98] transition-all duration-200 text-sm flex items-center justify-center gap-2"
        >
          <span className="text-lg">📅</span>
          Дневник сессий
        </button>

        {/* Last Session */}
        {lastSession && lastEmotion && (
          <div className="bg-white/90 backdrop-blur rounded-2xl p-4 shadow-sm border border-indigo-100 text-left">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              Последняя сессия
            </p>
            <div className="flex items-center gap-3">
              <span className="text-3xl">{lastEmotion.emoji}</span>
              <div className="flex-1">
                <div className="font-medium text-slate-800 text-sm">
                  {lastEmotion.name} · {lastSession.intensity}/10
                </div>
                <div className="text-xs text-slate-500">
                  Отработано {lastSession.practicedSkills.length} навык(ов) ·{" "}
                  {lastSession.profile ? getProfileLabel(lastSession.profile) : "Без профиля"}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Description */}
        <div className="bg-white/80 backdrop-blur rounded-2xl p-6 shadow-sm border border-slate-100 text-left space-y-4">
          <p className="text-slate-700 leading-relaxed">
            Этот инструмент поможет вам найти подходящий ДБТ-навык в любой
            эмоциональной ситуации.
          </p>
          <div className="space-y-3">
            <Step num={1} text="Пройдите профилирование — узнайте свой тип" />
            <Step num={2} text="Выберите эмоцию, которую сейчас переживаете" />
            <Step num={3} text="Оцените её интенсивность" />
            <Step num={4} text="Получите технику и начните практику" />
          </div>
        </div>

        {/* Disclaimer */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800 text-left">
          <span className="font-semibold">⚠️ Важно:</span> Этот инструмент создан
          для образовательных целей и не заменяет работу с психотерапевтом. При
          наличии мыслей о самоповреждении обратитесь за профессиональной помощью.
        </div>

        {/* Buttons */}
        <div className="space-y-3">
          <button
            onClick={onStart}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold py-4 px-6 rounded-2xl shadow-lg shadow-indigo-200 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
          >
            Начать с профилирования
          </button>
          <button
            onClick={onProfileChoice}
            className="w-full bg-white text-slate-600 font-medium py-3.5 px-6 rounded-2xl border border-slate-200 hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98] transition-all duration-200 text-sm"
          >
            Я знаю свой тип →
          </button>
          {profile ? (
            <button
              onClick={onSkipProfiling}
              className="w-full bg-white text-slate-700 font-medium py-3.5 px-6 rounded-2xl border border-slate-200 hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98] transition-all duration-200"
            >
              Продолжить как{" "}
              <span className="text-indigo-600 font-semibold">
                {getProfileLabel(profile)}
              </span>
            </button>
          ) : (
            <button
              onClick={onSkipProfiling}
              className="w-full bg-white text-slate-600 font-medium py-3.5 px-6 rounded-2xl border border-slate-200 hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98] transition-all duration-200 text-sm"
            >
              Пропустить профилирование →
            </button>
          )}
        </div>

        {/* Footer */}
        <p className="text-xs text-slate-400">
          Основано на протоколах ДБТ (Linehan, 1993) и RO-ДБТ (Lynch, 2018)
        </p>
      </div>
    </div>
  );
}

function Step({ num, text }: { num: number; text: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
        {num}
      </div>
      <p className="text-slate-600 text-sm">{text}</p>
    </div>
  );
}