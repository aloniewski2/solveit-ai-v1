import { useCallback, useState } from "react";
import { Camera, Upload, X, Image as ImageIcon, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useNativeCamera } from "@/hooks/useNativeCamera";

interface ImageUploadProps {
  onImageSelect: (file: File | null, preview: string) => void;
  selectedImage: string | null;
  onClear: () => void;
}

export function ImageUpload({ onImageSelect, selectedImage, onClear }: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const { takePhoto, pickFromGallery, isLoading: cameraLoading, isNative } = useNativeCamera();

  const handleFile = useCallback(
    (file: File) => {
      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = (e) => {
          onImageSelect(file, e.target?.result as string);
        };
        reader.readAsDataURL(file);
      }
    },
    [onImageSelect]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleNativeCamera = useCallback(async () => {
    const result = await takePhoto();
    if (result?.dataUrl) {
      onImageSelect(null, result.dataUrl);
    }
  }, [takePhoto, onImageSelect]);

  const handleNativeGallery = useCallback(async () => {
    const result = await pickFromGallery();
    if (result?.dataUrl) {
      onImageSelect(null, result.dataUrl);
    }
  }, [pickFromGallery, onImageSelect]);

  return (
    <div className="relative">
      <AnimatePresence mode="wait">
        {selectedImage ? (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border bg-card shadow-card"
          >
            <img
              src={selectedImage}
              alt="Selected"
              className="h-full w-full object-cover"
            />
            <Button
              variant="secondary"
              size="icon"
              className="absolute right-3 top-3 h-8 w-8 rounded-full bg-background/90 backdrop-blur-sm"
              onClick={onClear}
            >
              <X className="h-4 w-4" />
            </Button>
          </motion.div>
        ) : (
          <motion.div
            key="upload"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={cn(
              "relative flex aspect-video w-full flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed transition-all duration-200",
              isDragging
                ? "border-primary bg-accent/50"
                : "border-border bg-muted/30 hover:border-primary/50 hover:bg-muted/50"
            )}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent">
              {cameraLoading ? (
                <Loader2 className="h-8 w-8 text-accent-foreground animate-spin" />
              ) : (
                <ImageIcon className="h-8 w-8 text-accent-foreground" />
              )}
            </div>
            <div className="text-center">
              <p className="font-display text-lg font-medium text-foreground">
                {cameraLoading ? "Opening camera..." : "Drop your photo here"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                or use the buttons below
              </p>
            </div>

            <div className="flex gap-3">
              {isNative ? (
                // Native app: use Capacitor camera
                <>
                  <Button 
                    variant="hero" 
                    size="lg" 
                    onClick={handleNativeCamera}
                    disabled={cameraLoading}
                  >
                    {cameraLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Camera className="h-5 w-5" />
                    )}
                    Take Photo
                  </Button>
                  <Button 
                    variant="action" 
                    size="lg" 
                    onClick={handleNativeGallery}
                    disabled={cameraLoading}
                  >
                    <Upload className="h-5 w-5" />
                    Gallery
                  </Button>
                </>
              ) : (
                // Web: use file inputs
                <>
                  <label>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      onChange={handleFileInput}
                    />
                    <Button variant="hero" size="lg" asChild>
                      <span className="cursor-pointer">
                        <Camera className="h-5 w-5" />
                        Take Photo
                      </span>
                    </Button>
                  </label>
                  <label>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileInput}
                    />
                    <Button variant="action" size="lg" asChild>
                      <span className="cursor-pointer">
                        <Upload className="h-5 w-5" />
                        Upload
                      </span>
                    </Button>
                  </label>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
