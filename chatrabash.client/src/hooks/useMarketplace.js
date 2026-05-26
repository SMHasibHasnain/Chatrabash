import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as svc from "../services/marketplaceService";

// Central place for query keys so mutations can invalidate consistently.
export const marketplaceKeys = {
  all: ["marketplace"],
  approved: (category) => ["marketplace", "approved", category || "all"],
  manage: (status, category) => ["marketplace", "manage", status || "all", category || "all"],
};

// ---------- Queries ----------

// Boarder: Approved ads in the caller's hostel, optionally filtered by category.
export function useApprovedAds(category) {
  return useQuery({
    queryKey: marketplaceKeys.approved(category),
    queryFn: () => svc.fetchApprovedAds(category),
  });
}

// Manager: every ad in the hostel (all statuses), optional status/category filters.
export function useHostelAds({ status, category } = {}) {
  return useQuery({
    queryKey: marketplaceKeys.manage(status, category),
    queryFn: () => svc.fetchHostelAds({ status, category }),
  });
}

// ---------- Mutations ----------
// Each mutation invalidates the whole "marketplace" tree so both the boarder
// grid and the manager table refetch after a change.

function useMarketplaceMutation(mutationFn) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => qc.invalidateQueries({ queryKey: marketplaceKeys.all }),
  });
}

export function useCreateAd() {
  return useMarketplaceMutation(svc.createAd);
}

export function useMarkAsSold() {
  return useMarketplaceMutation(svc.markAdSold);
}

// approve === true -> approveAd, otherwise rejectAd.
export function useModerateAd() {
  return useMarketplaceMutation(({ adId, approve }) =>
    approve ? svc.approveAd(adId) : svc.rejectAd(adId)
  );
}

export function useDeleteAd() {
  return useMarketplaceMutation(svc.deleteAd);
}
