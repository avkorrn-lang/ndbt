import { useState, useMemo } from "react";
import { skills, type Skill, moduleIcons } from "../data/dbtData";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";

const moduleLabels: Record<string, string> = {
  mindfulness: "Осознанность",
  distress: "Терпимость к дистрессу",
  emotion: "Регуляция эмоций",
  interpersonal: "Межличностная эффективность",
  "ro-dbt": "RO-ДБТ",
};

const moduleColors: Record<string, string> = {
  mindfulness: "#3b82f6",
  distress: "#ef4444",
  emotion: "#f59e0b",
  interpersonal: "#22c55e",
  "ro-dbt": "#8b5cf6",
};

const profileLabels: Record<string, string> = {
  both: "Для всех",
  impulsive: "Импульсивный",
  hypercontrol: "Гиперконтроль",
};

export default function SkillsLibraryScreen() {
  const [search, setSearch] = useState("");
  const [selectedModule, setSelectedModule] = useState<string | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);

  const filteredSkills = useMemo(() => {
    let list = skills;
    if (selectedModule) {
      list = list.filter((s) => s.module === selectedModule);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.shortDescription.toLowerCase().includes(q) ||
          s.moduleLabel.toLowerCase().includes(q)
      );
    }
    return list;
  }, [search, selectedModule]);

  const grouped = useMemo(() => {
    const map = new Map<string, Skill[]>();
    for (const s of filteredSkills) {
      if (!map.has(s.module)) map.set(s.module, []);
      map.get(s.module)!.push(s);
    }
    return map;
  }, [filteredSkills]);

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1" style={{ color: "var(--color-text)" }}>
          📚 Библиотека навыков
        </h1>
        <p style={{ color: "var(--color-text-secondary)", fontSize: "0.9rem" }}>
          Полный каталог всех ДБТ и RO-ДБТ техник с пошаговыми инструкциями
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="flex-1 relative">
          <span
            className="absolute left-3 top-1/2 -translate-y-1/2 text-base pointer-events-none select-none"
            style={{ color: "var(--color-text-tertiary)" }}
          >
            🔍
          </span>
          <input
            type="text"
            placeholder="Поиск по названию или описанию..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg text-sm outline-none transition-theme"
            style={{
              backgroundColor: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              color: "var(--color-text)",
            }}
          />
        </div>
      </div>

      {/* Module filter chips */}
      <div className="flex flex-wrap gap-2 mb-5">
        {Object.entries(moduleLabels).map(([key, label]) => {
          const isActive = selectedModule === key;
          const color = moduleColors[key] || "#6366f1";
          return (
            <button
              key={key}
              onClick={() => setSelectedModule(selectedModule === key ? null : key)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 hover-lift"
              style={{
                backgroundColor: isActive ? color + "18" : "var(--color-surface)",
                color: isActive ? color : "var(--color-text-secondary)",
                border: `1.5px solid ${isActive ? color : "var(--color-border)"}`,
              }}
            >
              <span>{moduleIcons[key]}</span>
              {label}
            </button>
          );
        })}
      </div>

      {/* Count */}
      <p className="text-sm mb-5" style={{ color: "var(--color-text-tertiary)" }}>
        Найдено навыков: <strong style={{ color: "var(--color-text)" }}>{filteredSkills.length}</strong>
      </p>

      {/* Skills Grid — grouped by module */}
      <div className="space-y-8">
        {Array.from(grouped.entries()).map(([module, moduleSkills], mi) => (
          <div key={module}>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: moduleColors[module] || "#6366f1" }}
              />
              <h3 className="text-sm font-semibold" style={{ color: "var(--color-text)" }}>
                {moduleLabels[module] || module}
              </h3>
              <span className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>
                {moduleSkills.length}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {moduleSkills.map((skill, si) => (
                <button
                  key={skill.id}
                  onClick={() => setSelectedSkill(skill)}
                  className="w-full text-left p-4 rounded-xl border transition-all duration-250 hover-lift group animate-fade-in-up"
                  style={{
                    backgroundColor: "var(--color-surface)",
                    borderColor: "var(--color-border)",
                    boxShadow: "var(--shadow-sm)",
                    animationDelay: `${mi * 0.1 + si * 0.04}s`,
                  }}
                >
                  {/* Top row: icons + module */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0 transition-transform duration-250 group-hover:scale-110"
                        style={{ backgroundColor: (moduleColors[module] || "#6366f1") + "14" }}
                      >
      {moduleIcons[module]}
                      </span>
                      <h4 className="font-semibold text-sm" style={{ color: "var(--color-text)" }}>
                        {skill.name}
                      </h4>
                    </div>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0"
                      style={{
                        backgroundColor: "var(--color-primary-light)",
                        color: "var(--color-primary)",
                      }}
                    >
                      {profileLabels[skill.profile]}
                    </span>
                  </div>

                  <p className="text-xs leading-relaxed pr-1" style={{ color: "var(--color-text-secondary)" }}>
                    {skill.shortDescription}
                  </p>

                  {skill.duration && (
                    <p className="text-xs mt-2 flex items-center gap-1" style={{ color: "var(--color-text-tertiary)" }}>
                      ⏱ {skill.duration}
                    </p>
                  )}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Empty state */}
      {filteredSkills.length === 0 && (
        <div className="text-center py-16 animate-fade-in-up" style={{ color: "var(--color-text-tertiary)" }}>
          <p className="text-4xl mb-3">📭</p>
          <p className="text-lg font-medium">Ничего не найдено</p>
          <p className="text-sm mt-1">Попробуйте изменить фильтры или поисковый запрос</p>
        </div>
      )}

      {/* Skill Detail Modal */}
      <Modal open={!!selectedSkill} onClose={() => setSelectedSkill(null)} title={selectedSkill?.name}>
        {selectedSkill && (
          <div className="space-y-4">
            {/* Meta */}
            <div className="flex flex-wrap gap-2">
              <Badge variant="default">
                {moduleIcons[selectedSkill.module]} {selectedSkill.moduleLabel}
              </Badge>
              <Badge variant="default">{profileLabels[selectedSkill.profile]}</Badge>
              {selectedSkill.duration && <Badge variant="default">⏱ {selectedSkill.duration}</Badge>}
            </div>

            {/* Description */}
            <div>
              <h4 className="text-sm font-semibold mb-1.5" style={{ color: "var(--color-text)" }}>
                Описание
              </h4>
              <p className="text-sm leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
                {selectedSkill.fullDescription}
              </p>
            </div>

            {/* Steps */}
            <div>
              <h4 className="text-sm font-semibold mb-2" style={{ color: "var(--color-text)" }}>
                Пошаговая инструкция
              </h4>
              <div className="space-y-0">
                {selectedSkill.steps.map((step, i) => (
                  <div
                    key={i}
                    className="flex gap-3 py-2"
                    style={{
                      borderBottom:
                        i < selectedSkill.steps.length - 1
                          ? "1px solid var(--color-border-light)"
                          : "none",
                    }}
                  >
                    <span
                      className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                      style={{
                        backgroundColor: "var(--color-primary-light)",
                        color: "var(--color-primary)",
                        border: "1px solid var(--color-primary)",
                      }}
                    >
                      {i + 1}
                    </span>
                    <p className="text-sm leading-relaxed pt-0.5" style={{ color: "var(--color-text-secondary)" }}>
                      {step}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Tip */}
            {selectedSkill.tip && (
              <div
                className="rounded-lg p-4 flex items-start gap-3"
                style={{
                  backgroundColor: "var(--color-accent-light)",
                  border: "1px solid var(--color-accent)",
                }}
              >
                <span className="text-lg flex-shrink-0 mt-0.5">💡</span>
                <div>
                  <h4 className="text-sm font-semibold mb-0.5" style={{ color: "var(--color-text)" }}>
                    Совет
                  </h4>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
                    {selectedSkill.tip}
                  </p>
                </div>
              </div>
            )}

            <Button variant="secondary" className="w-full mt-4" onClick={() => setSelectedSkill(null)}>
              Закрыть
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}