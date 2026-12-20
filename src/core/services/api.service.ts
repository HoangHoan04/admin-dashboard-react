import type { AxiosResponse } from 'axios';
import { createHttpClient } from '../interceptors/auth.interceptor';
import { endpointService } from './endpoint.service';

/* eslint-disable @typescript-eslint/no-explicit-any */
const http = createHttpClient();

/** Port of the Angular `ApiService` (HttpClient -> axios, Observables -> Promises). */
export const apiService = {
  get AUTH() {
    return endpointService.AUTH;
  },
  get ACTION_LOG() {
    return endpointService.ACTION_LOG;
  },
  get UPLOAD_FILE() {
    return endpointService.UPLOAD_FILE;
  },

  get<T>(url: string): Promise<T> {
    return http.get<T>(url).then((r) => r.data);
  },

  post<T>(url: string, body: any): Promise<T> {
    return http.post<T>(url, body).then((r) => r.data);
  },

  postBlob(url: string, body: any = {}): Promise<AxiosResponse<Blob>> {
    return http.post<Blob>(url, body, { responseType: 'blob' });
  },

  uploadFile<T>(url: string, file: File, fieldName = 'file'): Promise<T> {
    const formData = new FormData();
    formData.append(fieldName, file);
    return http.post<T>(url, formData).then((r) => r.data);
  },

  uploadFileWithFields<T>(
    url: string,
    file: File,
    fields?: Record<string, string>,
    fieldName = 'file',
  ): Promise<T> {
    const formData = new FormData();
    formData.append(fieldName, file);
    if (fields) {
      Object.entries(fields).forEach(([key, value]) => formData.append(key, value));
    }
    return http.post<T>(url, formData).then((r) => r.data);
  },

  uploadFiles<T>(url: string, files: File[], fieldName = 'files'): Promise<T> {
    const formData = new FormData();
    files.forEach((file) => formData.append(fieldName, file));
    return http.post<T>(url, formData).then((r) => r.data);
  },

  put<T>(url: string, body: any): Promise<T> {
    return http.put<T>(url, body).then((r) => r.data);
  },

  delete<T>(url: string): Promise<T> {
    return http.delete<T>(url).then((r) => r.data);
  },
};
