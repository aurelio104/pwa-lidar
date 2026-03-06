/**
 * Export para plataformas e-commerce
 * JCavalier, Shopify, WooCommerce
 */

export type EcommercePlatform = "jcavalier" | "shopify" | "woocommerce";

export interface EcommerceExportOptions {
  platform: EcommercePlatform;
  title?: string;
  sku?: string;
  price?: string;
  description?: string;
}

const PLATFORM_CONFIG = {
  jcavalier: {
    name: "JCavalier",
    formats: ["glb", "gltf", "png"],
    fields: ["title", "sku", "price", "description"],
  },
  shopify: {
    name: "Shopify",
    formats: ["glb", "usdz", "png"],
    fields: ["title", "sku", "price", "description"],
  },
  woocommerce: {
    name: "WooCommerce",
    formats: ["glb", "gltf", "png"],
    fields: ["title", "sku", "price", "description"],
  },
} as const;

export function getPlatformConfig(platform: EcommercePlatform) {
  return PLATFORM_CONFIG[platform];
}

export function generateProductJSON(
  options: EcommerceExportOptions,
  _imageBlob?: Blob
): string {
  const { platform, title = "Producto", sku = "", price = "0", description = "" } = options;
  const base: Record<string, string> = {
    title,
    sku,
    price,
    description,
    platform,
    exportedAt: new Date().toISOString(),
  };
  return JSON.stringify(base, null, 2);
}

export function downloadForPlatform(
  imageBlob: Blob,
  options: EcommerceExportOptions
): void {
  const json = generateProductJSON(options);
  const name = (options.sku || options.title || "producto").replace(/\s+/g, "-").toLowerCase();
  const imgExt = imageBlob.type.includes("png") ? "png" : "jpg";
  const urlImg = URL.createObjectURL(imageBlob);
  const a = document.createElement("a");
  a.href = urlImg;
  a.download = `${name}-${options.platform}.${imgExt}`;
  a.click();
  URL.revokeObjectURL(urlImg);
  const blob = new Blob([json], { type: "application/json" });
  const urlJson = URL.createObjectURL(blob);
  const a2 = document.createElement("a");
  a2.href = urlJson;
  a2.download = `${name}-${options.platform}-meta.json`;
  a2.click();
  URL.revokeObjectURL(urlJson);
}
