export interface EcommercePlatform {
  id: string;
  name: string;
  icon: string;
}

export interface UploadConfig {
  platform: string;
  productId?: string;
  title?: string;
  description?: string;
  format: "glb" | "gltf";
  optimizeForWeb: boolean;
}
