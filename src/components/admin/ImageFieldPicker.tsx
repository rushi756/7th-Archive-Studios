"use client";

import { useRef } from "react";
import { Upload } from "lucide-react";
import { STUDIO_IMAGE_PRESETS } from "@/src/lib/studioStore";

interface ImageFieldPickerProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
}

export function ImageFieldPicker({ label, value, onChange }: ImageFieldPickerProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold text-[#0E0F14]">{label}</label>
        <div className="flex items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="sr-only"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#0E0F14]/15 bg-[#F0F1FA] text-[11px] font-medium text-[#0E0F14]/80 hover:border-[#2A44F5] hover:text-[#2A44F5] transition-colors cursor-pointer"
          >
            <Upload className="w-3 h-3" />
            <span>Upload</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div className="w-28 h-20 rounded-xl overflow-hidden border border-[#0E0F14]/12 bg-[#DDE0EF] shrink-0">
          {value ? (
            <img
              src={value}
              alt={label}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[10px] font-mono text-[#0E0F14]/40">
              No image
            </div>
          )}
        </div>

        <div className="flex-1 w-full space-y-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/assets/images/... or https://..."
            className="w-full rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3 py-2 text-xs font-mono text-[#0E0F14] placeholder:text-[#0E0F14]/38 focus:outline-none focus:border-[#2A44F5] focus:bg-white"
          />

          <div className="flex flex-wrap gap-1.5">
            {STUDIO_IMAGE_PRESETS.map((preset) => {
              const active = value === preset.url;
              return (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => onChange(preset.url)}
                  className={`px-2 py-1 rounded text-[10px] font-medium border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#2A44F5] border-[#2A44F5] text-white"
                      : "bg-white border-[#0E0F14]/12 text-[#0E0F14]/65 hover:border-[#2A44F5]"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
