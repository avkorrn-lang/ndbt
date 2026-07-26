import { useState } from "react";
import {
  emotions,
  Profile,
  Skill,
  getSkillsForContext,
  moduleColors,
  moduleIcons,
  getProfileLabel,
} from "../data/dbtData";

interface Props {
  emotionId: string;
  intensity: number;
  profile: Profile;
  onBack: () => void;
  onNewSession: () => void;
  onHome: () => void;
}

function getIntensityBadge(intensity: number): { label: string; color: string } {
  if (intensity <= 2) return { label: `${intensity}/10 — Очень слабо`, color: "bg-green-100 text-green-700" };
  if (intensity <= 4) return { label: `${intensity}/10 — Слабо`, color: "bg-lime-100 text-lime-700" };
  if (intensity <= 6) return { label: `${intensity}/10 — Умеренно`, color: "bg-amber-100 text-amber-700" };
  if (intensity <= 8) return { label: `${intensity}/10 — Сильно`, color: "bg-orange-100 text-orange-700" };
  return { label: `${intensity}/10 — Крайне сильно`, color: "bg-red-100 text-red-700" };
}

export default function SkillsScreen({
  emotionId,
  intensity,
  profile,
  onBack,
  onNewSession,
  onHome,
}: Props) {
  const [expandedSkill, setExpandedSkill] = useState<string | null>(null);
  const [practicedSkills, setPracticedSkills] = useState<Set<string>>(new Set());

  const emotion = emotions.find((e) => e.id === emotionId);
  const { skills, rationale } = getSkillsForContext(emotionId, intensity, profile);
  const intensityBadge = getIntensityBadge(intensity);

  const handleToggle = (skillId: string) => {
    setExpandedSkill(expandedSkill === skillId ? null : skillId);
  };

  const handlePracticed = (skillId: string) => {
    setPracticedSkills((prev) => {
      const next = new Set(prev);
      if (next.has(skillId)) {
        next.delete(skillId);
      } else {
        next.add(skillId);
      }
      return next;
    });
  };

  if (!emotion) return null;

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-10">
      <div className="max-w-lg w-full space-y-5">
        {/* Header */}
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors flex-shrink-0"
          >
            ←
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Ваши навыки</h1>
            <p className="text-sm text-slate-500">Подобрано под вашу ситуацию</p>
          </div>
        </div>

        {/* Context Summary */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Ваша ситуация
          </h2>
          <div className="flex flex-wrap gap-2">
            <span className={`${emotion.color} border text-sm font-medium px-3 py-1 rounded-full`}>
              {emotion.emoji} {emotion.name}
            </span>
            <span className={`${intensityBadge.color} text-sm font-medium px-3 py-1 rounded-full`}>
              {intensityBadge.label}
            </span>
            {profile && (
              <span className="bg-indigo-100 text-indigo-800 text-sm font-medium px-3 py-1 rounded-full">
                {profile === "impulsive" ? "🌊" : "🏔️"} {getProfileLabel(profile)}
              </span>
            )}
          </div>
          {rationale && (
            <p className="text-sm text-slate-600 bg-slate-50 rounded-xl px-3 py-2 italic">
              💬 {rationale}
            </p>
          )}
        </div>

        {/* Urgency Banner for high intensity */}
        {intensity >= 8 && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-800">
            <p className="font-semibold mb-1">🚨 Высокая интенсивность</p>
            <p>
              При очень сильных эмоциях начните с первого навыка в списке — он поможет
              успокоить нервную систему через тело. Остальные используйте после.
            </p>
          </div>
        )}

        {/* Skills List */}
        {skills.length > 0 ? (
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-700">
              Рекомендованные техники ({skills.length}):
            </h2>
            {skills.map((skill, index) => (
              <SkillCard
                key={skill.id}
                skill={skill}
                index={index}
                isExpanded={expandedSkill === skill.id}
                isPracticed={practicedSkills.has(skill.id)}
                onToggle={() => handleToggle(skill.id)}
                onPracticed={() => handlePracticed(skill.id)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-slate-50 rounded-2xl p-8 text-center">
            <p className="text-slate-500">
              Для данной комбинации навыки не найдены. Попробуйте пройти профилирование.
            </p>
          </div>
        )}

        {/* Progress */}
        {skills.length > 0 && practicedSkills.size > 0 && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
            <p className="text-emerald-800 text-sm font-medium">
              ✅ Вы отработали {practicedSkills.size} из {skills.length} техник. Отличная работа!
            </p>
          </div>
        )}

        {/* Module Legend */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 space-y-3">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Модули ДБТ в этой сессии
          </h3>
          <div className="flex flex-wrap gap-2">
            {[...new Set(skills.map((s) => s.module))].map((mod) => (
              <span
                key={mod}
                className={`${moduleColors[mod]} border text-xs font-medium px-2.5 py-1 rounded-full`}
              >
                {moduleIcons[mod]} {skills.find((s) => s.module === mod)?.moduleLabel}
              </span>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={onNewSession}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold py-3.5 px-4 rounded-2xl shadow-lg shadow-indigo-200 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 text-sm"
          >
            Другая эмоция
          </button>
          <button
            onClick={onHome}
            className="bg-white text-slate-700 font-medium py-3.5 px-4 rounded-2xl border border-slate-200 hover:bg-slate-50 transition-all duration-200 text-sm"
          >
            На главную
          </button>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-slate-400 pb-4">
          ДБТ Навигатор · Техники по протоколам Linehan (1993) и Lynch (2018)
        </p>
      </div>
    </div>
  );
}

function SkillCard({
  skill,
  index,
  isExpanded,
  isPracticed,
  onToggle,
  onPracticed,
}: {
  skill: Skill;
  index: number;
  isExpanded: boolean;
  isPracticed: boolean;
  onToggle: () => void;
  onPracticed: () => void;
}) {
  return (
    <div
      className={`bg-white rounded-2xl border-2 shadow-sm transition-all duration-200 overflow-hidden ${
        isPracticed ? "border-emerald-300" : "border-slate-100"
      }`}
    >
      {/* Card Header */}
      <div
        className="p-4 cursor-pointer hover:bg-slate-50/50 transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-start gap-3">
          {/* Index */}
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5 ${
              isPracticed
                ? "bg-emerald-100 text-emerald-700"
                : "bg-indigo-100 text-indigo-700"
            }`}
          >
            {isPracticed ? "✓" : index + 1}
          </div>

          <div className="flex-1 min-w-0">
            {/* Module badge */}
            <span
              className={`${moduleColors[skill.module]} border text-xs font-medium px-2 py-0.5 rounded-full mb-2 inline-block`}
            >
              {moduleIcons[skill.module]} {skill.moduleLabel}
            </span>
            {/* Skill name */}
            <h3 className="font-semibold text-slate-900 text-sm leading-snug">
              {skill.name}
            </h3>
            {/* Short desc */}
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {skill.shortDescription}
            </p>
          </div>

          {/* Duration */}
          <div className="flex-shrink-0 flex flex-col items-end gap-1">
            {skill.duration && (
              <span className="text-xs text-slate-400 whitespace-nowrap">
                ⏱ {skill.duration}
              </span>
            )}
            <span className="text-slate-400 text-sm">{isExpanded ? "▲" : "▼"}</span>
          </div>
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="px-4 pb-5 space-y-4 border-t border-slate-100 pt-4">
          {/* Full Description */}
          <p className="text-sm text-slate-700 leading-relaxed">{skill.fullDescription}</p>

          {/* Steps */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Шаги выполнения
            </h4>
            <div className="space-y-2">
              {skill.steps.map((step, i) => (
                <div key={i} className="flex items-start gap-3 bg-slate-50 rounded-xl p-3">
                  <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <p className="text-sm text-slate-700 leading-relaxed">{step}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Tip */}
          {skill.tip && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
              <p className="text-sm text-amber-800">
                <span className="font-semibold">💡 Совет:</span> {skill.tip}
              </p>
            </div>
          )}

          {/* Practice Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPracticed();
            }}
            className={`w-full py-3 px-4 rounded-xl font-medium text-sm transition-all duration-200 ${
              isPracticed
                ? "bg-emerald-100 text-emerald-700 border border-emerald-300 hover:bg-emerald-200"
                : "bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-md active:scale-[0.98]"
            }`}
          >
            {isPracticed ? "✅ Выполнено! Нажмите, чтобы отменить" : "Отметить как выполненное"}
          </button>
        </div>
      )}
    </div>
  );
}
