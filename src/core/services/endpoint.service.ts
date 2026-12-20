import { environment } from '../../environments/environment';

const baseUrl = environment.apiUrl;

/** Port of the Angular `EndpointService`. */
export const endpointService = {
  AUTH: {
    LOGIN: `${baseUrl}/admin/auth/login`,
    REFRESH: `${baseUrl}/admin/auth/refresh`,
    CHANGE_PASSWORD: `${baseUrl}/admin/auth/change-password`,
    FORGOT_PASSWORD: `${baseUrl}/admin/auth/forgot-password`,
    RESET_PASSWORD_WITH_OTP: `${baseUrl}/admin/auth/reset-password-with-otp`,
    ME: `${baseUrl}/admin/auth/me`,
  },

  ACTION_LOG: {
    BASE: `${baseUrl}/action-logs`,
  },

  UPLOAD_FILE: {
    UPLOAD_SINGLE: `${baseUrl}/upload-file/upload-single`,
    UPLOAD_MULTI: `${baseUrl}/upload-file/upload-multi`,
    UPLOAD_IMAGE: `${baseUrl}/upload-file/upload-image`,
    UPLOAD_AUDIO: `${baseUrl}/upload-file/upload-audio`,
    UPLOAD_DOCUMENT: `${baseUrl}/upload-file/upload-document`,
    UPLOAD_CATBOX: `${baseUrl}/upload-file/upload-catbox`,
    UPLOAD_CATBOX_URL: `${baseUrl}/upload-file/upload-catbox-url`,
    UPLOAD_S3: `${baseUrl}/upload-file/upload-s3`,
    UPLOAD_SINGLE_S3: `${baseUrl}/upload-file/upload-single-s3`,
    UPLOAD_MULTI_S3: `${baseUrl}/upload-file/upload-multi-s3`,
    DOWNLOAD_IMAGES_ZIP: `${baseUrl}/upload-file/download-images-zip`,
  },
};
