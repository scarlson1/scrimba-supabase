export const salesQueryKeys = {
  all: ['sales'] as const,
  list: (filters: any) => [...salesQueryKeys.all, filters] as const,
  // list: (filters: ListingsQueryOptions) =>
  //   [...listingQueryKeys.all, filters] as [string, ListingsQueryOptions],
  // details: () => [...listingQueryKeys.all, 'detail'] as const,
  // detail: (sku: string, options?: GetListingOffersQuery) =>
  //   [...listingQueryKeys.details(), sku, options] as const,
};
