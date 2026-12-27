const paddingMap = {
  none: "",
  sm: "p-5",
  md: "p-6 sm:p-7",
  lg: "p-8 sm:p-9"
};
function Card({
  children,
  className = "",
  padding = "md",
  title,
  description,
  headerAction
}) {
  return <div
    className={`rounded-xl border border-slate-200 bg-white ${paddingMap[padding]} ${className}`}
  >
      {title ? <div className="mb-5">
          <CardHeader title={title} subtitle={description} action={headerAction} />
        </div> : null}
      {children}
    </div>;
}
function CardHeader({
  title,
  subtitle,
  action
}) {
  return <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
      <div>
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        {subtitle ? <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>;
}
export {
  Card,
  CardHeader
};
