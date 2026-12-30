"use client";
import { useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import { Upload, X } from "lucide-react";
import { toast } from "sonner";

const MAX_FILES = 5;
// the types the backend uploader accepts
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

function ReturnEvidenceInput({ files, onChange }: { files: File[]; onChange: (files: File[]) => void }) {
    const inputRef = useRef<HTMLInputElement>(null);

    const previewUrls = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);

    useEffect(() => {
        return () => previewUrls.forEach((url) => URL.revokeObjectURL(url));
    }, [previewUrls]);

    const addFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
        const incoming = Array.from(e.target.files || []).filter((file) => IMAGE_TYPES.includes(file.type));
        e.target.value = "";
        if (files.length + incoming.length > MAX_FILES) {
            toast.error(`You can only upload up to ${MAX_FILES} images`);
        }
        onChange([...files, ...incoming].slice(0, MAX_FILES));
    };

    return (
        <div>
            <p className="text-sm font-medium">Evidence (optional)</p>

            <input ref={inputRef} type="file" accept={IMAGE_TYPES.join(",")} multiple className="hidden" onChange={addFiles} />

            <button
                type="button"
                disabled={files.length >= MAX_FILES}
                onClick={() => inputRef.current?.click()}
                className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded border border-dashed border-[#e1e1e1] bg-zinc-50 py-4 text-sm text-muted-foreground hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
                <Upload className="size-4" />
                Upload photos
                <span className="text-xs">(Max {MAX_FILES} images)</span>
            </button>

            {files.length > 0 && (
                <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
                    {files.map((file, index) => (
                        <div key={`${file.name}-${index}`} className="relative aspect-square overflow-hidden rounded border border-[#e1e1e1]">
                            <Image src={previewUrls[index]} alt={file.name} fill unoptimized className="object-cover" />
                            <button
                                type="button"
                                onClick={() => onChange(files.filter((_, i) => i !== index))}
                                className="absolute right-1 top-1 flex size-5 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                                aria-label="Remove image"
                            >
                                <X className="size-3" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default ReturnEvidenceInput;
