import { useState, useEffect, useRef } from "react";
import { Send, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ImageUpload } from "./ImageUpload";

interface DiagnosisFormProps {
  onSubmit: (data: { image: string | null; description: string }) => void;
  isLoading: boolean;
  initialPrompt?: string;
}

export function DiagnosisForm({ onSubmit, isLoading, initialPrompt = "" }: DiagnosisFormProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (initialPrompt) {
      setDescription(initialPrompt);
      textareaRef.current?.focus();
    }
  }, [initialPrompt]);
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedImage && !description.trim()) return;
    onSubmit({ image: selectedImage, description: description.trim() });
  };

  const canSubmit = (selectedImage || description.trim()) && !isLoading;

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      <div>
        <label className="mb-3 block font-display text-sm font-medium text-foreground">
          Photo (optional)
        </label>
        <ImageUpload
          selectedImage={selectedImage}
          onImageSelect={(_, preview) => setSelectedImage(preview)}
          onClear={() => setSelectedImage(null)}
        />
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-background px-4 text-sm text-muted-foreground">
            or describe what you need help with
          </span>
        </div>
      </div>

      <div>
        <label
          htmlFor="description"
          className="mb-3 block font-display text-sm font-medium text-foreground"
        >
          What do you need help with?
        </label>
        <Textarea
          ref={textareaRef}
          id="description"
          placeholder="e.g., How do I make homemade pasta? My washing machine won't drain. What's the best way to organize my closet?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="min-h-[120px] resize-none rounded-xl border-border bg-card text-base placeholder:text-muted-foreground focus:ring-primary"
        />
      </div>

      <Button
        type="submit"
        variant="hero"
        size="xl"
        className="w-full"
        disabled={!canSubmit}
      >
        {isLoading ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            Analyzing...
          </>
        ) : (
          <>
            <Send className="h-5 w-5" />
            Get Answer
          </>
        )}
      </Button>
    </motion.form>
  );
}
