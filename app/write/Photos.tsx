"use client";

import { useEffect, useState } from "react";
import { ImagePlus } from "lucide-react";
import type { Photo } from "../lib/entry";
import { addPhoto, loadPhoto } from "./service";

/** Shows a photo that may not be on the website yet. */
export function DeskPhoto({ photo }: { photo: Photo }) {
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    let gone = false;
    loadPhoto(photo.id).then(
      (url) => gone || setSrc(url),
      () => {},
    );
    return () => {
      gone = true;
    };
  }, [photo.id]);
  // The picture comes from the service with the session, not from an address next/image could use.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={photo.alt} width={photo.w} height={photo.h} />;
}

export function PhotoPicker({ label, onPhoto }: { label: string; onPhoto: (photo: Photo) => void }) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  return (
    <div className="picker">
      <label className="link">
        <ImagePlus aria-hidden /> {busy ? "Adding the photo…" : label}
        {/* Naming the types makes iPhones hand over a JPG instead of their own format */}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={busy}
          onChange={async (event) => {
            const input = event.currentTarget;
            const file = input.files?.[0];
            if (!file) return;
            setBusy(true);
            setProblem("");
            try {
              onPhoto(await addPhoto(file));
            } catch (error) {
              setProblem((error as Error).message);
            }
            setBusy(false);
            input.value = "";
          }}
        />
      </label>
      {problem && (
        <p className="problem" role="alert">
          {problem}
        </p>
      )}
    </div>
  );
}
