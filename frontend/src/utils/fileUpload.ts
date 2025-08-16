import apiClient from '../services/api/apiClient';

interface FileUploadOptions {
  fieldName?: string;
  onUploadProgress?: (progressEvent: ProgressEvent) => void;
  headers?: Record<string, string>;
  additionalData?: Record<string, any>;
}

/**
 * Uploads a file to the server
 * @param url The API endpoint URL to upload the file to
 * @param file The file to upload
 * @param options Additional options for the upload
 * @returns A promise that resolves with the server response
 */
export const uploadFile = async <T = any>(
  url: string,
  file: File,
  options: FileUploadOptions = {}
): Promise<T> => {
  const {
    fieldName = 'file',
    onUploadProgress,
    headers = {},
    additionalData = {},
  } = options;

  const formData = new FormData();
  formData.append(fieldName, file);

  // Append additional data to form data if provided
  Object.entries(additionalData).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, value);
    }
  });

  const response = await apiClient.post<T>(url, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
      ...headers,
    },
    onUploadProgress,
  });

  return response.data;
};

/**
 * Validates a file before upload
 * @param file The file to validate
 * @param options Validation options
 * @returns An error message if validation fails, or null if valid
 */
export const validateFile = (
  file: File,
  options: {
    allowedTypes?: string[];
    maxSizeMB?: number;
  } = {}
): string | null => {
  const { allowedTypes, maxSizeMB = 5 } = options;
  const maxSize = maxSizeMB * 1024 * 1024; // Convert MB to bytes

  // Check file size
  if (file.size > maxSize) {
    return `File size must be less than ${maxSizeMB}MB`;
  }

  // Check file type
  if (allowedTypes && allowedTypes.length > 0) {
    const fileType = file.type.toLowerCase();
    const isValidType = allowedTypes.some((type) => {
      const typeRegex = new RegExp(`^${type.replace('*', '.*')}$`, 'i');
      return typeRegex.test(fileType);
    });

    if (!isValidType) {
      return `File type not allowed. Allowed types: ${allowedTypes.join(', ')}`;
    }
  }

  return null; // No errors
};

/**
 * Converts a file to a base64 string
 * @param file The file to convert
 * @returns A promise that resolves with the base64 string
 */
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

/**
 * Downloads a file from a URL or blob
 * @param data The file data (URL or Blob)
 * @param filename The name to save the file as
 */
export const downloadFile = (data: string | Blob, filename: string): void => {
  const url = typeof data === 'string' ? data : window.URL.createObjectURL(data);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  // Clean up the object URL if we created one
  if (typeof data !== 'string') {
    window.URL.revokeObjectURL(url);
  }
};

/**
 * Gets the appropriate file icon based on file type
 * @param filename The name or type of the file
 * @returns The name of the icon to use (from MUI icons)
 */
export const getFileIcon = (filename: string): string => {
  const extension = filename.split('.').pop()?.toLowerCase() || '';
  
  const iconMap: Record<string, string> = {
    // Documents
    pdf: 'PictureAsPdf',
    doc: 'Description',
    docx: 'Description',
    txt: 'Article',
    rtf: 'Article',
    
    // Spreadsheets
    xls: 'TableChart',
    xlsx: 'TableChart',
    csv: 'TableChart',
    
    // Images
    jpg: 'Image',
    jpeg: 'Image',
    png: 'Image',
    gif: 'Image',
    bmp: 'Image',
    svg: 'Image',
    webp: 'Image',
    
    // Archives
    zip: 'FolderZip',
    rar: 'FolderZip',
    '7z': 'FolderZip',
    tar: 'FolderZip',
    gz: 'FolderZip',
    
    // Default
    default: 'InsertDriveFile',
  };
  
  return iconMap[extension] || iconMap.default;
};
