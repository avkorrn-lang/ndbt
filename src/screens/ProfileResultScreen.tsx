import { Profile, getProfileLabel, getProfileDescription } from "../data/dbtData";

interface Props {
  profile: Profile;
  onContinue: () => void;
  onRedo: () => void;
}

const profileConfig = {
  impulsive: {
    icon: "🌊",
    gradient: "from-orange-500 to-red-500",
    bgGradient: "from-orange-50 to-red-50",
    border: "border-orange-200",
    badge: "bg-orange-100 text-orange-800 border-orange-200",
    traits: [
      "Интенсивные эмоциональные реакции",
      "Стремление действовать немедленно",
      "Чуткость к отношениям и близости",
      "Ярко выраженные чувства",
    ],
    focus: [
      "Снижение интенсивности через тело (ТИГР)",
      "Навыки торможения импульсов (СТОП)",
      "Регуляция эмоций (Противоположное действие)",
      "Навыки кризисного выживания",
    ],
    note: "Стандартный протокол ДБТ разработан именно для людей с интенсивными эмоциями. Вы в правильном месте.",
    color: "text-orange-700",
  },
  hypercontrol: {
    icon: "🏔️",
    gradient: "from-indigo-500 to-purple-600",
    bgGradient: "from-indigo-50 to-purple-50",
    border: "border-indigo-200",
    badge: "bg-indigo-100 text-indigo-800 border-indigo-200",
    traits: [
      "Тщательный самоконтроль и планирование",
      "Склонность подавлять эмоции",
      "Высокие стандарты к себе",
      "Ощущение отдалённости от людей",
    ],
    focus: [
      "Открытое выражение эмоций (RO-ДБТ)",
      "Гибкость мышления и допущение ошибок",
      "Сигналы социальной связи",
      "Самоисследование с любопытством",
    ],
    note: "Радикально открытый ДБТ (RO-ДБТ) создан специально для людей с гиперконтролем. Здесь вас поймут.",
    color: "text-indigo-700",
  },
};

export default function ProfileResultScreen({ profile, onContinue, onRedo }: Props) {
  if (!profile) return null;
  const config = profileConfig[profile];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="max-w-lg w-full space-y-6">
        {/* Result Card */}
        <div
          className={`bg-gradient-to-br ${config.bgGradient} rounded-2xl p-6 border ${config.border} space-y-5`}
        >
          <div className="text-center space-y-2">
            <div className="text-5xl mb-3">{config.icon}</div>
            <span
              className={`inline-block text-xs font-semibold px-3 py-1 rounded-full border ${config.badge}`}
            >
              Ваш профиль
            </span>
            <h2
              className={`text-2xl font-bold ${config.color} mt-2`}
            >
              {getProfileLabel(profile)}
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              {getProfileDescription(profile)}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {/* Traits */}
            <div className="bg-white/70 rounded-xl p-4">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                Характерные черты
              </h3>
              <ul className="space-y-2">
                {config.traits.map((t, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                    <span className="text-slate-400 mt-0.5">•</span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>

            {/* Focus */}
            <div className="bg-white/70 rounded-xl p-4">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                Фокус работы в ДБТ
              </h3>
              <ul className="space-y-2">
                {config.focus.map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                    <span className={`${config.color} mt-0.5 font-bold`}>✓</span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Note */}
          <div className="bg-white/60 rounded-xl p-4 text-center">
            <p className="text-sm text-slate-600 italic">{config.note}</p>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-500 text-center">
          Это упрощённое профилирование. Точный диагноз ставит специалист. Результат может меняться.
        </div>

        {/* Buttons */}
        <div className="space-y-3">
          <button
            onClick={onContinue}
            className={`w-full bg-gradient-to-r ${config.gradient} text-white font-semibold py-4 px-6 rounded-2xl shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-200`}
          >
            Выбрать эмоцию →
          </button>
          <button
            onClick={onRedo}
            className="w-full bg-white text-slate-600 font-medium py-3.5 px-6 rounded-2xl border border-slate-200 hover:bg-slate-50 transition-all duration-200 text-sm"
          >
            Пройти заново
          </button>
        </div>
      </div>
    </div>
  );
}
