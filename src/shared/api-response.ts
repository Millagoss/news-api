export type BaseApiResponse<T = unknown> = {
  Success: boolean;
  Message: string;
  Object: T | null;
  Errors: string[] | null;
};

export type PaginatedApiResponse<T> = {
  Success: boolean;
  Message: string;
  Object: T[];
  PageNumber: number;
  PageSize: number;
  TotalSize: number;
  Errors: null;
};

export function ok<T>(message: string, object: T): BaseApiResponse<T> {
  return { Success: true, Message: message, Object: object, Errors: null };
}

export function fail(message: string, errors: string[], object: unknown = null): BaseApiResponse {
  return { Success: false, Message: message, Object: object, Errors: errors };
}

export function paginated<T>(
  message: string,
  object: T[],
  pageNumber: number,
  pageSize: number,
  totalSize: number
): PaginatedApiResponse<T> {
  return {
    Success: true,
    Message: message,
    Object: object,
    PageNumber: pageNumber,
    PageSize: pageSize,
    TotalSize: totalSize,
    Errors: null
  };
}
