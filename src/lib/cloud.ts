/**
 * Cloud - estructura para subida a S3/R2
 * Configurar VITE_CLOUD_URL y endpoints en backend
 */

export const cloudConfig = {
  uploadUrl: import.meta.env.VITE_CLOUD_UPLOAD_URL || "",
  enabled: !!(import.meta.env.VITE_CLOUD_UPLOAD_URL),
};

export async function uploadToCloud(
  blob: Blob,
  path: string,
  _token?: string
): Promise<{ url: string }> {
  if (!cloudConfig.enabled) {
    throw new Error("Cloud upload no configurado");
  }
  const form = new FormData();
  form.append("file", blob, path);
  const res = await fetch(cloudConfig.uploadUrl, {
    method: "POST",
    body: form,
    headers: _token ? { Authorization: `Bearer ${_token}` } : {},
  });
  if (!res.ok) throw new Error("Error al subir");
  const json = await res.json();
  return { url: json.url ?? json.location ?? "" };
}
