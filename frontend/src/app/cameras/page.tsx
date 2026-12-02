import { CamerasManager } from "@/features/cameras/components/cameras-manager";

export default function CamerasPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Cameras</h1>
        <p className="text-sm text-neutral-500">
          Manage local webcams and future RTSP camera sources via <code>/api/v1/cameras</code>.
        </p>
      </div>
      <CamerasManager />
    </main>
  );
}
