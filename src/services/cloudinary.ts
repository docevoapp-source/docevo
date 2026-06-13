const CLOUD_NAME = 'dqehxslde';
const UPLOAD_PRESET = 'docevo_unsigned';
const UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

interface UploadResult {
  url: string;
  secureUrl: string;
  publicId: string;
}

export const uploadImage = async (
  uri: string,
  folder: string,
  tenantId: string,
): Promise<UploadResult> => {
  const formData = new FormData();
  const filename = uri.split('/').pop() ?? 'upload.jpg';
  const match = /\.(\w+)$/.exec(filename);
  const type = match ? `image/${match[1]}` : 'image/jpeg';

  formData.append('file', {
    uri,
    name: filename,
    type,
  } as unknown as Blob);
  formData.append('upload_preset', UPLOAD_PRESET);
  formData.append('folder', `docevo/${tenantId}/${folder}`);

  const response = await fetch(UPLOAD_URL, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Upload failed: ${response.status}`);
  }

  const data = await response.json() as Record<string, unknown>;
  return {
    url: data['url'] as string,
    secureUrl: data['secure_url'] as string,
    publicId: data['public_id'] as string,
  };
};

export const getLogoUrl = (url: string, size: number): string => {
  if (!url.includes('cloudinary.com')) return url;
  return url.replace('/upload/', `/upload/w_${size},h_${size},c_fill,g_center/`);
};
