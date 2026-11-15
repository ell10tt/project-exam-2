export interface ApiResponse<T> {
  data: T
  meta: object
}

export interface PaginationParams {
  page?: number
  limit?: number
  sort?: string
  sortOrder?: 'asc' | 'desc'
}
