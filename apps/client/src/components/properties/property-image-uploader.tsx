"use client";

import {
  IMAGE_EXTENSIONS,
  MAX_IMAGE_SIZE_BYTES,
  MAX_IMAGE_NUMBER,
} from "@repo/types";
import { Button } from "@repo/ui/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { Input } from "@repo/ui/components/ui/input";
import { ImagePlus, UploadCloud, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

function ImagePreview({ file }: { file: File }) {
  const [preview, setPreview] = useState("");

  useEffect(() => {
    const reader = new FileReader();
    let cancelled = false;

    reader.onload = () => {
      if (!cancelled && typeof reader.result === "string")
        setPreview(reader.result);
    };

    reader.readAsDataURL(file);

    return () => {
      cancelled = true;
      if (reader.readyState == FileReader.LOADING) reader.abort();
    };
  }, [file]);

  if (!preview) return null;

  return (
    <Image
      src={preview}
      alt={file.name}
      fill
      unoptimized
      sizes="(max-width: 1280px) 100vw, 1280px"
      className="object-cover"
    />
  );
}

interface PropertyImageUploaderProps {
  images: File[];
  onChange: (image: File[]) => void;

  // TODO: Creare un tipo
  existingImages: {
    id: string;
    url: string;
    altText: string;
    contentType: string | null;
    sizeBytes: number;
    width: number | null;
    height: number | null;
    isPrimary: boolean;
    sortOrder: number;
    expiresIn: number;
  }[];
  onExistingImagesChange: (
    images: {
      id: string;
      url: string;
      altText: string;
      contentType: string | null;
      sizeBytes: number;
      width: number | null;
      height: number | null;
      isPrimary: boolean;
      sortOrder: number;
      expiresIn: number;
    }[],
  ) => void;

  disabled?: boolean;
  maxFiles?: number;
  maxSizeBytes?: number;
}

export function PropertyImageUploader({
  images,
  onChange,

  existingImages,
  onExistingImagesChange,

  disabled = false,
  maxFiles = MAX_IMAGE_NUMBER,
  maxSizeBytes = MAX_IMAGE_SIZE_BYTES,
}: PropertyImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function addImage(files: FileList | File[]) {
    setError(null);

    const selectedFiles = Array.from(files);
    const totalImages = images.length + existingImages.length;
    const availableSlots = maxFiles - totalImages;

    if (availableSlots <= 0) {
      setError(`You can upload a maximum of ${maxFiles} images.`);
      return;
    }

    const validFiles: File[] = [];
    const errors: string[] = [];

    for (const file of selectedFiles) {
      if (!Object.keys(IMAGE_EXTENSIONS).includes(file.type)) {
        errors.push(`${file.name}: unsupported format.`);
        continue;
      }

      if (file.size > maxSizeBytes) {
        errors.push(`${file.name}: maximum size si ${maxSizeBytes}MB`);
        continue;
      }

      if (
        existingImages.length + images.length + validFiles.length >=
        maxFiles
      ) {
        errors.push(`You can upload a maximum of ${maxFiles} images.`);
      }

      validFiles.push(file);
    }

    if (validFiles.length > 0) onChange([...images, ...validFiles]);
    if (errors.length > 0) {
      setError(errors.join(" "));
    }
  }

  function removeImage(index: number) {
    onChange(images.filter((_, i) => i !== index));
  }

  function removeExistingImage(id: string) {
    onExistingImagesChange(existingImages.filter((image) => image.id !== id));
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);

    if (disabled) return;

    addImage(e.dataTransfer.files);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Property images</CardTitle>
        <CardDescription>
          Add photos of your property. The first uploaded image will be used as
          the main image
        </CardDescription>
      </CardHeader>

      <CardContent
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex min-h-44 flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center transition-colors ${
          isDragging
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50"
        } ${disabled ? "pointer-events-none opacity-50" : ""}`}
      >
        <UploadCloud className="mb-3 size-8 text-muted-foreground" />

        <p className="text-sm font-medium">Drag and drop your images here</p>

        <p className="mt-1 text-xs text-muted-foreground">
          {Object.keys(IMAGE_EXTENSIONS).join(", ")} - Maximum {maxSizeBytes}
        </p>

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-4"
          disabled={disabled || images.length >= maxFiles}
          onClick={() => inputRef.current?.click()}
        >
          <ImagePlus className="mr-2 size-4" />
          Select images
        </Button>

        <Input
          ref={inputRef}
          type="file"
          accept={Object.keys(IMAGE_EXTENSIONS).join(",")}
          multiple
          hidden
          disabled={disabled}
          onChange={(e) => {
            if (e.target.files) addImage(e.target.files);

            e.target.value = "";
          }}
        />
      </CardContent>
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      {existingImages.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-medium">
            Existing images ({existingImages.length})
          </p>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {existingImages.map((image) => (
              <div key={image.id} className="group relative">
                <div className="relative aspect-square overflow-hidden rounded-lg border bg-muted">
                  <Image
                    src={image.url}
                    alt={image.altText}
                    fill
                    unoptimized
                    sizes="(max-width: 1280px) 100vw, 1280px"
                    className="object-cover"
                  />
                </div>

                {image.isPrimary && (
                  <span className="absolute bottom-2 left-2 rounded-md bg-background/90 px-2 py-1 text-xs font-medium shadow">
                    Main image
                  </span>
                )}

                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute right-2 top-2 size-7 rounded-full opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                  disabled={disabled}
                  onClick={() => removeExistingImage(image.id)}
                  aria-label="Remove existing image"
                >
                  <X className="size-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {images.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">
              Selectd images ({images.length}/{maxFiles})
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {images.map((file, index) => (
              <div
                key={`${file.name}-${file.lastModified}-${index}`}
                className="group relative"
              >
                <div className="aspect-square overflow-hidden rounded-lg border bg-muted">
                  <ImagePreview file={file} />
                </div>

                {index === 0 && (
                  <span className="absolute bottom-2 left-2 rounded-md bg-background/90 px-2 py-1 text-xs font-medium shadow">
                    Main image
                  </span>
                )}

                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute right-2 top-2 size-7 rounded-full opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                  disabled={disabled}
                  onClick={() => removeImage(index)}
                  aria-label={`Remove ${file.name}`}
                >
                  <X className="size-4" />
                </Button>

                <p className="mt-1 truncate text-xs text-muted-foreground">
                  {file.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
