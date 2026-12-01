import Image from "next/image";

export default function DatedLogo({ markOnly = false }: { markOnly?: boolean }) {
  return (
    <Image
      className={markOnly ? "dated-logo-mark" : "dated-logo"}
      src={markOnly ? "/brand/dated-mark.svg" : "/brand/dated-logo.svg"}
      alt={markOnly ? "" : "Dated"}
      width={markOnly ? 398 : 1241}
      height={364}
      loading="eager"
      unoptimized
    />
  );
}
