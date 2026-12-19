/**
 * @file multer.d.ts
 * @description Minimal TypeScript declaration for multer file upload middleware.
 */

declare module 'multer' {
  import type { Request, RequestHandler } from 'express';

  export interface MulterFile {
    fieldname: string;
    originalname: string;
    encoding: string;
    mimetype: string;
    size: number;
    destination: string;
    filename: string;
    path: string;
  }

  export interface DiskStorageOptions {
    destination: (
      req: Request,
      file: MulterFile,
      callback: (error: Error | null, destination: string) => void,
    ) => void;
    filename: (
      req: Request,
      file: MulterFile,
      callback: (error: Error | null, filename: string) => void,
    ) => void;
  }

  export interface Options {
    storage?: unknown;
    limits?: { fileSize?: number; files?: number };
  }

  interface MulterInstance {
    single(fieldName: string): RequestHandler;
    array(fieldName: string, maxCount?: number): RequestHandler;
  }

  function multer(options?: Options): MulterInstance;
  namespace multer {
    function diskStorage(options: DiskStorageOptions): unknown;
  }

  export default multer;
}
