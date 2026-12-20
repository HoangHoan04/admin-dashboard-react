import type { UploadFileResult, UploadMode } from '../models/upload.models';
import { apiService as api } from './api.service';

/** Port of the Angular `UploadService`. */
export const uploadService = {
  uploadSingle(file: File): Promise<UploadFileResult> {
    return api.uploadFile<UploadFileResult>(api.UPLOAD_FILE.UPLOAD_SINGLE, file);
  },

  uploadMulti(files: File[]): Promise<UploadFileResult[]> {
    return api.uploadFiles<UploadFileResult[]>(api.UPLOAD_FILE.UPLOAD_MULTI, files);
  },

  uploadImage(file: File): Promise<UploadFileResult> {
    return api.uploadFile<UploadFileResult>(api.UPLOAD_FILE.UPLOAD_IMAGE, file);
  },

  uploadAudio(file: File): Promise<UploadFileResult> {
    return api.uploadFile<UploadFileResult>(api.UPLOAD_FILE.UPLOAD_AUDIO, file);
  },

  uploadDocument(file: File): Promise<UploadFileResult> {
    return api.uploadFile<UploadFileResult>(api.UPLOAD_FILE.UPLOAD_DOCUMENT, file);
  },

  uploadCatbox(file: File): Promise<UploadFileResult> {
    return api.uploadFile<UploadFileResult>(api.UPLOAD_FILE.UPLOAD_CATBOX, file);
  },

  uploadCatboxFromUrl(url: string): Promise<UploadFileResult> {
    return api.post<UploadFileResult>(api.UPLOAD_FILE.UPLOAD_CATBOX_URL, { url });
  },

  uploadS3(file: File, folder?: string): Promise<UploadFileResult> {
    return api.uploadFileWithFields<UploadFileResult>(
      api.UPLOAD_FILE.UPLOAD_S3,
      file,
      folder ? { folder } : undefined,
    );
  },

  uploadSingleS3(file: File, isHd = false): Promise<UploadFileResult> {
    return api.uploadFileWithFields<UploadFileResult>(api.UPLOAD_FILE.UPLOAD_SINGLE_S3, file, {
      isHD: isHd ? 'true' : 'false',
    });
  },

  uploadMultiS3(files: File[]): Promise<UploadFileResult[]> {
    return api.uploadFiles<UploadFileResult[]>(api.UPLOAD_FILE.UPLOAD_MULTI_S3, files);
  },

  uploadByMode(file: File, mode: UploadMode = 'single'): Promise<UploadFileResult> {
    switch (mode) {
      case 'image':
        return this.uploadImage(file);
      case 'document':
        return this.uploadDocument(file);
      case 'audio':
        return this.uploadAudio(file);
      case 'catbox':
        return this.uploadCatbox(file);
      case 's3':
        return this.uploadS3(file);
      default:
        return this.uploadSingle(file);
    }
  },
};
