import { Profile, getProfileLabel, getProfileDescription } from "../data/dbtData";

interface Props {
  onSelect: (profile: Profile) => void;
  onBack: () => void;
}

const profiles = [
  {
    id: "impulsive" as Profile,
    icon: "🌊",
    emoji: "😠😢😰",
    gradient: "from-orange-500 to-red-500",
    bgGradient: "from-orange-50 to-red-50",
    border: "border-orange-200",
    badge: "bg-orange-100 text-orange-800",
    label: "Импульсивный тип",
    description: "Интенсивные эмоции, импульсивные реакции, чуткость к отношениям",
    traits: [
      "Эмоции захлёстывают — трудно сдержаться",
      "Говорю/делаю, а потом жалею",
      "Остро реагирую на похвалу и критику",
      "«Ты слишком эмоциональный(ая)» — слышу часто",
    ],
  },
  {
    id: "hypercontrol" as Profile,
    icon: "🏔️",
    emoji: "😐🧊💪",
    gradient: "from-indigo-500 to-purple-600",
    bgGradient: "from-indigo-50 to-purple-50",
    border: "border-indigo-200",
    badge: "bg-indigo-100 text-indigo-800",
    label: "Гиперконтроль",
    description: "Самоконтроль, подавление эмоций, высокие стандарты к себе",
    traits: [
      "Всегда держу себя в руках — даже когда тяжело",
      "Подавляю эмоции, чтобы не выглядеть слабым(ой)",
      "Высокие требования к себе и окружающим",
      "«Ты всегда такой(ая) спокойный(ая)» — слышу часто",
    ],
  },
];

export default function ProfileChoiceScreen({ onSelect, onBack }: Props) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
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
            <h1 className="text-xl font-bold text-slate-900">Выберите свой тип</h1>
            <p className="text-sm text-slate-500">Выберите, что больше похоже на вас</p>
          </div>
        </div>

        {/* Profile Cards */}
        {profiles.map((p) => (
          <button
            key={p.id}
            onClick={() => onSelect(p.id)}
            className={`w-full text-left bg-gradient-to-br ${p.bgGradient} rounded-2xl p-5 border-2 ${p.border} hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 shadow-sm hover:shadow-md`}
          >
            <div className="flex items-start gap-4">
              <div
                className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${p.gradient} flex items-center justify-center text-2xl shadow-md flex-shrink-0`}
              >
                {p.icon}
              </div>
              <div className="flex-1 min-w-0">
                <span className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full ${p.badge} mb-2`}>
                  {p.label}
                </span>
                <p className="text-sm text-slate-600 leading-relaxed mb-3">{p.description}</p>
                <ul className="space-y-1">
                  {p.traits.map((t, i) => (
                    <li key={i} className="flex items-start gap-1.5 text-xs text-slate-500">
                      <span className="text-slate-400 mt-0.5">•</span>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </button>
        ))}

        {/* Info */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-500 text-center">
          Не уверены? Пройдите профилирование — это займёт всего минуту.
        </div>
      </div>
    </div>
  );
}