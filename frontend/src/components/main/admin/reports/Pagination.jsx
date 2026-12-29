import { ChevronLeft, ChevronRight } from "lucide-react";
import { useReportsStore } from "@/store/useReportsStore";

export default function Pagination({ paginationData }) {
  const { currentPage, setCurrentPage } = useReportsStore();
  const totalPages = paginationData?.totalPages || 1;
  const totalRecords = paginationData?.total ?? 0;
  const page = paginationData?.currentPage ?? currentPage;
  const limit = paginationData?.limit ?? 10;
  const start = totalRecords === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, totalRecords);

  return (
    <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-white text-xs text-gray-500">
      <span>
        Showing {start}–{end} of {totalRecords}
      </span>
      <div className="flex items-center space-x-2">
        <button
          onClick={() => setCurrentPage(Math.max(page - 1, 1))}
          disabled={page <= 1}
          className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="h-4 w-4 text-gray-600" />
        </button>
        <span className="font-medium text-gray-800">
          {page} / {totalPages}
        </span>
        <button
          onClick={() => setCurrentPage(Math.min(page + 1, totalPages))}
          disabled={page >= totalPages}
          className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronRight className="h-4 w-4 text-gray-600" />
        </button>
      </div>
    </div>
  );
}
