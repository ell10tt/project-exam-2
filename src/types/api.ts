export interface ApiResponse<T, TMeta = object> {
  data: T
  meta: TMeta
}

export interface PaginationMeta {
  currentPage: number
  isFirstPage: boolean
  isLastPage: boolean
  nextPage: number | null
  pageCount: number
  previousPage: number | null
  totalCount: number
}

export interface PaginationParams {
  page?: number
  limit?: number
  sort?: string
  sortOrder?: 'asc' | 'desc'
}
