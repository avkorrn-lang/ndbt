import { useState } from "react";
import { profilingQuestions, Profile } from "../data/dbtData";

interface Props {
  onComplete: (profile: Profile) => void;
  onBack: () => void;
}

export default function ProfilingScreen({ onComplete, onBack }: Props) {
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<("A" | "B")[]>([]);
  const [selected, setSelected] = useState<"A" | "B" | null>(null);
  const [animating, setAnimating] = useState(false);

  const question = profilingQuestions[currentQ];
  const total = profilingQuestions.length;
  const progress = ((currentQ) / total) * 100;

  const handleSelect = (choice: "A" | "B") => {
    if (animating) return;
    setSelected(choice);
  };

  const handleNext = () => {
    if (!selected || animating) return;
    setAnimating(true);

    const newAnswers = [...answers, selected];

    setTimeout(() => {
      if (currentQ < total - 1) {
        setAnswers(newAnswers);
        setCurrentQ(currentQ + 1);
        setSelected(null);
        setAnimating(false);
      } else {
        // Calculate result
        const impulsiveCount = newAnswers.filter((a) => a === "A").length;
        const hypercontrolCount = newAnswers.filter((a) => a === "B").length;
        const profile: Profile =
          impulsiveCount >= hypercontrolCount ? "impulsive" : "hypercontrol";
        onComplete(profile);
      }
    }, 200);
  };

  const handleBack = () => {
    if (currentQ > 0) {
      setCurrentQ(currentQ - 1);
      setAnswers(answers.slice(0, -1));
      setSelected(null);
    } else {
      onBack();
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="max-w-lg w-full space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button
            onClick={handleBack}
            className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors flex-shrink-0"
          >
            ←
          </button>
          <div className="flex-1">
            <div className="flex justify-between text-xs text-slate-500 mb-1.5">
              <span>Профилирование</span>
              <span>
                {currentQ + 1} / {total}
              </span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Question Card */}
        <div
          className={`bg-white rounded-2xl p-6 shadow-sm border border-slate-100 transition-opacity duration-200 ${
            animating ? "opacity-0" : "opacity-100"
          }`}
        >
          <div className="mb-6">
            <span className="inline-block text-xs font-medium text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full mb-3">
              Вопрос {currentQ + 1}
            </span>
            <h2 className="text-lg font-semibold text-slate-900 leading-snug">
              {question.text}
            </h2>
          </div>

          <div className="space-y-3">
            <OptionButton
              letter="A"
              text={question.optionA}
              selected={selected === "A"}
              onSelect={() => handleSelect("A")}
            />
            <OptionButton
              letter="B"
              text={question.optionB}
              selected={selected === "B"}
              onSelect={() => handleSelect("B")}
            />
          </div>
        </div>

        {/* Next Button */}
        <button
          onClick={handleNext}
          disabled={!selected}
          className={`w-full py-4 px-6 rounded-2xl font-semibold transition-all duration-200 ${
            selected
              ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-200 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]"
              : "bg-slate-100 text-slate-400 cursor-not-allowed"
          }`}
        >
          {currentQ < total - 1 ? "Следующий вопрос →" : "Завершить профилирование"}
        </button>

        {/* Tip */}
        <p className="text-center text-xs text-slate-400">
          Выбирайте то, что больше всего похоже на вас в большинстве ситуаций
        </p>
      </div>
    </div>
  );
}

function OptionButton({
  letter,
  text,
  selected,
  onSelect,
}: {
  letter: string;
  text: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-150 flex items-start gap-3 ${
        selected
          ? "border-indigo-500 bg-indigo-50"
          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
      }`}
    >
      <span
        className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 transition-colors ${
          selected ? "bg-indigo-500 text-white" : "bg-slate-100 text-slate-500"
        }`}
      >
        {letter}
      </span>
      <span
        className={`text-sm leading-relaxed mt-0.5 ${
          selected ? "text-indigo-900 font-medium" : "text-slate-700"
        }`}
      >
        {text}
      </span>
    </button>
  );
}
