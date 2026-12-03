import { PageShell } from "@/components/layout/page-shell";
import { CamerasManager } from "@/features/cameras";

export default function CamerasPage() {
  return (
    <PageShell
      title="Cameras"
      description={
        <>
          Manage local webcams and future RTSP camera sources via{" "}
          <code>/api/v1/cameras</code>.
        </>
      }
    >
      <CamerasManager />
    </PageShell>
  );
}
