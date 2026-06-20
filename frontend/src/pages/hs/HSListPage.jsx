import HSListView from "./HSListView";

export default function HSListPage() {
  return (
    <HSListView
      endpoint="/hs/hs-records-list"
      detailPath="/hs/hs-detail-page"
      showExport
    />
  );
}
