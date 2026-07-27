import { Profile } from "../data/dbtData";
import Badge from "../components/ui/Badge";

interface Props {
  onSelect: (profile: Profile) => void;
  onBack: () => void;
}

const profiles = [
  {
    id: "impulsive" as Profile,
    icon: "🌊",
    badge: "info" as const,
    title: "Импульсивный тип",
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
    badge: "error" as const,
    title: "Гиперконтроль",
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
    <div>
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-theme hover-lift"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            color: "var(--color-text-secondary)",
          }}
          aria-label="Назад"
        >←</button>
        <div>
          <h1 className="text-xl font-bold" style={{ color: "var(--color-text)" }}>
            Выберите свой тип
          </h1>
          <p className="text-sm" style={{ color: "var(--color-text-tertiary)" }}>
            Что больше похоже на вас?
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        {profiles.map((p, i) => (
          <button
            key={p.id}
            onClick={() => onSelect(p.id)}
            className="text-left rounded-xl border-2 p-5 hover-lift transition-all duration-200 animate-fade-in-up"
            style={{
              backgroundColor: "var(--color-surface)",
              borderColor: "var(--color-border)",
              animationDelay: `${i * 0.1}s`,
            }}
          >
            <div className="flex items-start gap-4">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
                style={{
                  background: p.id === "impulsive"
                    ? "linear-gradient(135deg, #f97316, #ef4444)"
                    : "linear-gradient(135deg, #6366f1, #8b5cf6)",
                  boxShadow: "var(--shadow-md)",
                }}
              >{p.icon}</div>
              <div className="flex-1 min-w-0">
                <Badge variant={p.badge} size="sm">{p.title}</Badge>
                <p className="text-sm mt-2 leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
                  {p.description}
                </p>
                <ul className="space-y-1 mt-3">
                  {p.traits.map((t, ti) => (
                    <li key={ti} className="flex items-start gap-1.5 text-xs" style={{ color: "var(--color-text-tertiary)" }}>
                      <span className="mt-0.5 opacity-50">•</span>{t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </button>
        ))}
      </div>

      <div
        className="rounded-xl p-4 text-center text-sm animate-fade-in-up"
        style={{
          backgroundColor: "var(--color-primary-light)",
          border: "1px solid var(--color-primary)",
          color: "var(--color-text-secondary)",
        }}
      >
        Не уверены? Пройдите профилирование — это займёт всего минуту.
      </div>
    </div>
  );
}