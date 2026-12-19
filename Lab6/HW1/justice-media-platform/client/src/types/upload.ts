export type UploadResourceType = "image" | "video";

export interface SignedUploadData {
  signature: string;

  timestamp: number;

  publicId: string;

  overwrite: string;

  apiKey: string;

  cloudName: string;

  resourceType: UploadResourceType;

  uploadUrl: string;
}

export interface SignedUploadResponse {
  success: boolean;

  data: SignedUploadData;
}

export interface CloudinaryUploadResponse {
  existing?: boolean;

  secure_url: string;

  public_id: string;

  resource_type: UploadResourceType;
}

export interface UploadedMedia {
  mediaUrl: string;

  mediaPublicId: string;

  mediaType: UploadResourceType;
}
