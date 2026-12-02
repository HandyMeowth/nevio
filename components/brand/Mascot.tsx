import Image from "next/image";
import { mascotAssets, mascotPose, type MascotPoseId } from "@/lib/brand/assets";

export function Mascot({
  pose,
  size,
  className = "",
}: {
  pose: MascotPoseId;
  size?: number;
  className?: string;
}) {
  const asset = mascotPose(pose);
  const record = mascotAssets.find((item) => item.file.endsWith(asset.file));

  const dimension = size ?? 144;

  if (record && record.readiness !== "missing") {
    return (
      <Image
        src={record.publicPath}
        alt={`NEVIO beaver, ${asset.label} pose`}
        width={dimension}
        height={dimension}
        className={`shrink-0 object-contain ${className}`}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={`NEVIO beaver, ${asset.label} pose. Production artwork is not in the repository.`}
      className={`flex shrink-0 flex-col items-center justify-center rounded-card border border-dashed border-line bg-brand-soft p-3 text-center ${className}`}
      style={size ? { width: size, height: size } : undefined}
    >
      <p className="text-xs font-semibold text-navy">{asset.label}</p>
      <p className="mt-1 text-xs leading-4 text-muted">Not produced</p>
    </div>
  );
}
