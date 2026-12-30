import { useId, useState } from "react";
import { Upload } from "lucide-react";
import type React from "react";
import type { RefObject } from "react";

import { cn } from "#/lib/utils";

export interface FileDropzoneProps {
  fileInputRef: RefObject<HTMLInputElement | null>;
  handleBoxClick: () => void;
  handleDragOver?: (e: React.DragEvent<HTMLDivElement>) => void;
  handleDragLeave?: (e: React.DragEvent<HTMLDivElement>) => void;
  handleDrop: (e: React.DragEvent<HTMLDivElement>) => void;
  handleFileSelect: (files: FileList | null) => void;
  accept?: string;
  maxSizeLabel?: string;
  title?: string;
  disabled?: boolean;
  className?: string;
}

export function FileDropzone({
  fileInputRef,
  handleBoxClick,
  handleDragOver,
  handleDragLeave,
  handleDrop,
  handleFileSelect,
  accept = "image/*",
  maxSizeLabel = "4MB max",
  title = "Upload a project image",
  disabled = false,
  className,
}: FileDropzoneProps) {
  const inputId = useId();
  const [isDragging, setIsDragging] = useState(false);

  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
    handleDragOver?.(e);
  };

  const onDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    setIsDragging(false);
    handleDragLeave?.(e);
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (!disabled) {
      handleDrop(e);
    }
  };

  return (
    <div className={cn("w-full", className)}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        onKeyDown={(e) => {
          if (disabled) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleBoxClick();
          }
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center rounded-lg border-1 border-dashed border-border bg-muted/10 p-8 text-center transition-colors",
          "hover:border-primary/50 hover:bg-muted/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          isDragging && "border-primary bg-primary/5",
          disabled && "pointer-events-none opacity-50",
        )}
        onClick={() => {
          if (!disabled) handleBoxClick();
        }}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
      >
        <div className="mb-2.5 rounded-full bg-muted p-3">
          <Upload className="h-5 w-5 text-muted-foreground" />
        </div>

        <p className="text-sm font-medium text-foreground">{title}</p>

        <p className="mt-1 text-xs text-muted-foreground">
          or,{" "}
          <label
            htmlFor={inputId}
            onClick={(e) => e.stopPropagation()}
            className="cursor-pointer font-medium text-primary underline-offset-4 hover:underline"
          >
            click to browse
          </label>{" "}
          ({maxSizeLabel})
        </p>

        <input
          ref={fileInputRef}
          id={inputId}
          type="file"
          accept={accept}
          disabled={disabled}
          className="hidden"
          onChange={(e) => {
            handleFileSelect(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
    </div>
  );
}
