import HSListView from "./HSListView";

export default function AllHsPage() {
  return (
    <HSListView
      endpoint="/hs/hs-records-list-all"
      detailPath="/hs/hs-view-detail-page"
      title="समस्त अपराधी डेटा सूची"
    />
  );
}
