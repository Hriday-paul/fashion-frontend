"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { Camera } from "lucide-react";
import { toast } from "sonner";
import userBannerPlaceholder from "@/assets/banner/user-placeholder.png";
import { UpdateProfile } from "@/lib/Actions/Profile.action";

const ImageEditorModal = dynamic(() => import("@/components/shared/ImageEditorModal"), {
  ssr: false,
});

interface ProfileBannerProps {
  url?: string | null;
  alt: string;
  editable: boolean; // own profile: the banner can be replaced from here
}

export default function ProfileBanner({ url, alt, editable }: ProfileBannerProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [editingFile, setEditingFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const savedUrl = url?.trim() || "";

  // the saved banner has arrived, so the local preview is no longer needed
  useEffect(() => setPreview(""), [savedUrl]);

  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow picking the same file again
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file");
      return;
    }
    setEditingFile(file);
  };

  const handleSave = async (blob: Blob) => {
    setPreview(URL.createObjectURL(blob));
    setIsSaving(true);

    try {
      const payload = new FormData();
      payload.append(
        "charityThumbnail",
        new File([blob], `banner-${Date.now()}.jpg`, { type: blob.type || "image/jpeg" })
      );

      const res = await UpdateProfile({ payload });
      if (!res.success) {
        throw new Error(res.message);
      }

      toast.success("Banner updated successfully");
      router.refresh();
    } catch (error: any) {
      if (isRedirectError(error)) {
        throw error; // Let Next.js handle the redirect
      }
      setPreview("");
      toast.error(error?.message || "Failed to update banner");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="group relative w-full h-44 sm:h-56 md:h-64 lg:h-72 rounded-2xl overflow-hidden bg-muted mb-6">
      <Image
        src={preview || savedUrl || userBannerPlaceholder}
        alt={alt}
        fill
        priority
        quality={100}
        unoptimized={Boolean(preview) || !savedUrl}
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 1200px, 1400px"
        className="object-cover"
      />

      {editable && (
        <>
          {isSaving ? (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <span className="loader"></span>
            </div>
          ) : (
            // shown on hover; touch screens have no hover, so there the button stays in the corner
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100 [@media(hover:none)]:opacity-100 [@media(hover:none)]:bg-transparent [@media(hover:none)]:items-end [@media(hover:none)]:justify-end [@media(hover:none)]:p-3">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-white text-gray-800 text-sm font-medium hover:bg-gray-100 shadow-sm transition cursor-pointer"
              >
                <Camera className="size-4" />
                {savedUrl || preview ? "Change Banner" : "Upload Banner"}
              </button>
            </div>
          )}

          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleFileChange}
          />

          <ImageEditorModal
            isOpen={Boolean(editingFile)}
            onClose={() => setEditingFile(null)}
            image={editingFile}
            onSave={handleSave}
          />
        </>
      )}
    </div>
  );
}
