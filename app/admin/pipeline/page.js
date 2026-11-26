import PipelineMonitor from "../../pipeline/page";

// Admin Pipeline Monitor — reuses the exact Pipeline Monitor page content
// (stages, real run summary, data-quality distribution) inside the
// login-guarded admin area.
export default function AdminPipeline() {
  return (<div className="space-y-4">
    <p className="text-xs font-bold tracking-widest text-amber-300">ADMIN VIEW — SAME LIVE PIPELINE DATA AS THE PUBLIC /pipeline PAGE</p>
    <PipelineMonitor />
  </div>);
}
