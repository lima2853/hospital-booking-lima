import { Building2, Stethoscope, User } from "lucide-react";
const ROLE_OPTIONS = [
  { value: "patient", label: "Patient", Icon: User },
  { value: "doctor", label: "Doctor", Icon: Stethoscope },
  { value: "manager", label: "Manager", Icon: Building2 }
];
function RoleToggle({
  value,
  onChange,
  label = "Select account role"
}) {
  return <div className="space-y-1.5">
      <p className="text-xs font-semibold text-slate-600">{label}</p>
      <div
    role="radiogroup"
    aria-label={label}
    className="grid grid-cols-3 gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1"
  >
        {ROLE_OPTIONS.map(({ value: optionValue, label: optionLabel, Icon }) => {
    const isActive = value === optionValue;
    return <button
      key={optionValue}
      type="button"
      role="radio"
      aria-checked={isActive}
      onClick={() => onChange(optionValue)}
      className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-md px-2.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${isActive ? "bg-white text-slate-950 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
    >
              <Icon
      className={`h-3.5 w-3.5 shrink-0 ${isActive ? "text-sky-700" : "text-slate-500"}`}
      aria-hidden="true"
    />
              <span>{optionLabel}</span>
            </button>;
  })}
      </div>
    </div>;
}
export {
  RoleToggle
};
