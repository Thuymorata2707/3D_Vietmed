import React from "react";
import CategoryPage from "../CategoryPage.jsx";
export default function BiochemistryPage(props) { return <CategoryPage {...props} config={{ title: "Máy xét nghiệm sinh hóa", mark: "LAB", keys: ["lab", "chem"], matches: (item) => /sinh hóa|sinh hoá|biochem/i.test(`${item.label} ${item.type} ${item.name} ${item.model}`), description: "Thiết bị và hóa chất xét nghiệm sinh hóa trong danh mục phân phối.", related: [{ title: "Máy xét nghiệm", path: "/collections/may-xet-nghiem" }] }} />; }
