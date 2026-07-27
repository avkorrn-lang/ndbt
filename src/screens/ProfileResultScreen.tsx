import { Profile, getProfileLabel, getProfileDescription } from "../data/dbtData";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";

interface Props {
  profile: Profile;
  onContinue: () => void;
  onRedo: () => void;
}

const profileConfig = {
  impulsive: {
    icon: "🌊",
    gradient: "linear-gradient(135deg, #f97316, #ef4444)",
    badge: "info" as const,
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
  },
  hypercontrol: {
    icon: "🏔️",
    gradient: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    badge: "error" as const,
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
  },
};

export default function ProfileResultScreen({ profile, onContinue, onRedo }: Props) {
  if (!profile) return null;
  const config = profileConfig[profile];

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0"
          style={{ background: config.gradient, boxShadow: "var(--shadow-lg)" }}
        >{config.icon}</div>
        <div>
          <Badge variant={config.badge} size="md">Ваш профиль</Badge>
          <h1 className="text-2xl font-bold mt-1" style={{ color: "var(--color-text)" }}>
            {getProfileLabel(profile)}
          </h1>
        </div>
      </div>

      <Card className="mb-4 animate-fade-in-up">
        <p className="text-sm leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
          {getProfileDescription(profile)}
        </p>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        {/* Traits */}
        <Card className="animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
          <h3 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--color-text-tertiary)" }}>
            Характерные черты
          </h3>
          <ul className="space-y-2">
            {config.traits.map((t, i) => (
              <li key={i} className="flex items-start gap-2 text-sm" style={{ color: "var(--color-text-secondary)" }}>
                <span style={{ color: "var(--color-text-tertiary)" }}>•</span>{t}
              </li>
            ))}
          </ul>
        </Card>

        {/* Focus */}
        <Card className="animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
          <h3 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--color-text-tertiary)" }}>
            Фокус работы в ДБТ
          </h3>
          <ul className="space-y-2">
            {config.focus.map((f, i) => (
              <li key={i} className="flex items-start gap-2 text-sm" style={{ color: "var(--color-text)" }}>
                <span style={{ color: "var(--color-primary)" }}>✓</span>{f}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Note */}
      <Card className="mb-4 text-center animate-fade-in-up">
        <p className="text-sm italic" style={{ color: "var(--color-text-secondary)" }}>
          💡 {config.note}
        </p>
      </Card>

      {/* Disclaimer */}
      <div
        className="rounded-xl p-4 text-center text-xs mb-4 animate-fade-in-up"
        style={{
          backgroundColor: "var(--color-surface-secondary)",
          color: "var(--color-text-tertiary)",
        }}
      >
        Это упрощённое профилирование. Точный диагноз ставит специалист. Результат может меняться.
      </div>

      {/* Buttons */}
      <div className="space-y-3 animate-fade-in-up">
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          onClick={onContinue}
        >
          Выбрать эмоцию →
        </Button>
        <Button
          variant="ghost"
          size="md"
          className="w-full"
          onClick={onRedo}
        >
          Пройти заново
        </Button>
      </div>
    </div>
  );
}