import { useState, useCallback } from "react";
import { Camera, CameraResultType, CameraSource } from "@capacitor/camera";
import { Capacitor } from "@capacitor/core";

interface CameraResult {
  dataUrl: string;
  file?: File;
}

export function useNativeCamera() {
  const [isLoading, setIsLoading] = useState(false);
  const isNative = Capacitor.isNativePlatform();

  const takePhoto = useCallback(async (): Promise<CameraResult | null> => {
    if (!isNative) {
      // Fallback for web - return null to let the component use file input
      return null;
    }

    setIsLoading(true);
    try {
      const photo = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
        width: 1920,
        height: 1080,
      });

      if (photo.dataUrl) {
        return { dataUrl: photo.dataUrl };
      }
      return null;
    } catch (error) {
      console.error("Camera error:", error);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [isNative]);

  const pickFromGallery = useCallback(async (): Promise<CameraResult | null> => {
    if (!isNative) {
      return null;
    }

    setIsLoading(true);
    try {
      const photo = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Photos,
        width: 1920,
        height: 1080,
      });

      if (photo.dataUrl) {
        return { dataUrl: photo.dataUrl };
      }
      return null;
    } catch (error) {
      console.error("Gallery error:", error);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [isNative]);

  return {
    takePhoto,
    pickFromGallery,
    isLoading,
    isNative,
  };
}
