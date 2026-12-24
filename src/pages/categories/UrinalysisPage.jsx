import React from "react";
import CategoryPage from "../CategoryPage.jsx";
export default function UrinalysisPage(props) { return <CategoryPage {...props} config={{ title: "Máy xét nghiệm nước tiểu", mark: "LAB", keys: ["lab"], matches: (item) => /nước tiểu|urine|ua-/i.test(`${item.label} ${item.type} ${item.name} ${item.model}`), description: "Thiết bị xét nghiệm nước tiểu tự động phục vụ quy trình xét nghiệm trong phòng lab.", related: [{ title: "Máy xét nghiệm", path: "/collections/may-xet-nghiem" }] }} />; }
