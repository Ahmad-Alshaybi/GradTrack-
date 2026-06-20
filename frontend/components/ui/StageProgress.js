const STAGES = [
  { key: "planning", label: "التخطيط" },
  { key: "development", label: "التطوير" },
  { key: "testing", label: "الاختبار" },
  { key: "delivery", label: "التسليم" },
];

const STAGE_ORDER = ["planning", "development", "testing", "delivery"];

export default function StageProgress({ project }) {
  const currentIdx = STAGE_ORDER.indexOf(project.current_stage);

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
      <h3 className="font-bold text-lg mb-4 text-slate-700">مراحل المشروع</h3>
      <div className="flex items-center gap-0">
        {STAGES.map((stage, idx) => {
          const isDone =
            idx < currentIdx ||
            (idx === 0 && project.planning_approved) ||
            (idx === 1 && project.development_approved) ||
            (idx === 2 && project.testing_approved) ||
            (idx === 3 && project.delivery_approved);

          const isActive = idx === currentIdx;
          const isPending = idx > currentIdx;

          let statusClass = "stage-pending";
          if (isDone && !isActive) statusClass = "stage-done";
          if (isActive) statusClass = "stage-active";

          return (
            <div key={stage.key} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-base ${statusClass}`}
                >
                  {isDone && !isActive ? "✓" : idx + 1}
                </div>
                <span
                  className={`mt-2 text-sm font-medium text-center ${
                    isActive ? "text-blue-700" : isDone ? "text-green-700" : "text-slate-400"
                  }`}
                >
                  {stage.label}
                </span>
              </div>
              {idx < STAGES.length - 1 && (
                <div
                  className={`h-1 flex-1 mx-1 rounded ${
                    idx < currentIdx ? "bg-green-400" : "bg-slate-200"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
