import { useState, useEffect, useCallback } from "react";
import { Eye, FileText, RefreshCw, ShieldCheck, ShieldAlert } from "lucide-react";
import { api } from "../../utils/api";
import { useNavigate } from "react-router-dom";
import HSExportButton from "../../components/ExportHsAll";
import PageHeader from "../../components/ui/PageHeader";
import ListShell from "../../components/ui/ListShell";
import Button from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/Feedback";
import { CaseTag } from "../../components/ui/Badge";

const StatusPill = ({ status }) => {
  const isInPrison = status === "in_prison";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
        isInPrison
          ? "bg-danger-500/10 text-danger-600 dark:text-red-300"
          : "bg-success-500/10 text-success-600 dark:text-green-300"
      }`}
    >
      {isInPrison ? <ShieldAlert size={11} /> : <ShieldCheck size={11} />}
      {isInPrison ? "In Prison" : "Bailed"}
    </span>
  );
};

export default function HSListView({ endpoint, detailPath, showExport = false, title = "अपराधी डेटा सूची" }) {
  const nav = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  const fetchData = useCallback(async (pageToFetch, searchTerm) => {
    setLoading(true);
    try {
      const params = { page: pageToFetch, limit, ...(searchTerm && { search: searchTerm }) };
      const { data: result } = await api.get(endpoint, { params });
      setData(result.data || []);
      setTotalPages(result.totalPages || 1);
      setTotal(result.total || 0);
    } catch {
      // ListShell already shows an empty state; nothing destructive to do here.
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpoint]);

  useEffect(() => {
    fetchData(page, search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const handleSearch = (value) => {
    setSearch(value);
  };

  const runSearch = () => {
    setPage(1);
    fetchData(1, search);
  };

  return (
    <div>
      <PageHeader
        icon={FileText}
        title={title}
        subtitle={`कुल रिकॉर्ड: ${total}`}
        actions={
          <Button variant="outline" icon={RefreshCw} onClick={() => { setSearch(""); setPage(1); fetchData(1, ""); }}>
            रिफ्रेश करें
          </Button>
        }
      />

      {showExport && <HSExportButton searchQuery={search} className="mb-4" />}

      <ListShell
        search={search}
        onSearchChange={handleSearch}
        searchPlaceholder="HS नंबर, गाँव, जिला, राज्य से खोजें..."
        loading={loading}
        page={page}
        totalPages={totalPages}
        totalItems={total}
        itemLabel="रिकॉर्ड"
        onPageChange={(p) => setPage(p)}
        toolbarExtra={<Button onClick={runSearch} size="sm">खोजें</Button>}
      >
        {data.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={FileText} title="कोई डेटा नहीं मिला" description="कृपया अपनी खोज बदलें या नया रिकॉर्ड जोड़ें" />
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-sm">
                <thead className="bg-ink-50 text-ink-500 dark:bg-ink-800/60 dark:text-ink-400">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">क्रमांक</th>
                    <th className="px-4 py-3 text-left font-medium">HS नंबर</th>
                    <th className="px-4 py-3 text-left font-medium">अपराधी का नाम</th>
                    <th className="px-4 py-3 text-left font-medium">थाना</th>
                    <th className="px-4 py-3 text-left font-medium">चौकी</th>
                    <th className="px-4 py-3 text-left font-medium">स्थिति</th>
                    <th className="px-4 py-3 text-center font-medium">विवरण</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-200 dark:divide-ink-800">
                  {data.map((item, index) => (
                    <tr key={item._id} className="transition-colors hover:bg-ink-50 dark:hover:bg-ink-800/40">
                      <td className="px-4 py-3 text-ink-500 dark:text-ink-400">{(page - 1) * limit + index + 1}</td>
                      <td className="px-4 py-3"><CaseTag>{item.hs_no || "NA"}</CaseTag></td>
                      <td className="px-4 py-3 font-medium text-ink-900 dark:text-ink-100">{item?.name || "NA"}</td>
                      <td className="px-4 py-3 text-ink-600 dark:text-ink-300">{item?.created_by?.name || "NA"}</td>
                      <td className="px-4 py-3 text-ink-600 dark:text-ink-300">{item?.admin_id?.name || "NA"}</td>
                      <td className="px-4 py-3"><StatusPill status={item.status} /></td>
                      <td className="px-4 py-3 text-center">
                        <Button size="sm" variant="secondary" icon={Eye} onClick={() => nav(`${detailPath}/${item._id}`)}>
                          विवरण
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="divide-y divide-ink-200 md:hidden dark:divide-ink-800">
              {data.map((item, index) => (
                <div key={item._id} className="p-4">
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div>
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-ink-400">#{(page - 1) * limit + index + 1}</span>
                        <CaseTag>{item.hs_no || "NA"}</CaseTag>
                        <StatusPill status={item.status} />
                      </div>
                      <h3 className="font-semibold text-ink-900 dark:text-ink-100">{item?.name || "NA"}</h3>
                    </div>
                    <Button size="sm" icon={Eye} onClick={() => nav(`${detailPath}/${item._id}`)}>
                      विवरण
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-ink-400">थाना</span>
                      <p className="font-medium text-ink-800 dark:text-ink-200">{item?.created_by?.name || "NA"}</p>
                    </div>
                    <div>
                      <span className="text-ink-400">चौकी</span>
                      <p className="truncate font-medium text-ink-800 dark:text-ink-200">{item?.admin_id?.name || "NA"}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </ListShell>
    </div>
  );
}
