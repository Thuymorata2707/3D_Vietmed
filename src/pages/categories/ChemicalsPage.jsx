import React from "react";
import CategoryPage from "../CategoryPage.jsx";
export default function ChemicalsPage(props) { return <CategoryPage {...props} config={{ title: "Hóa chất - sinh phẩm", mark: "LAB", keys: ["chem"], description: "Hóa chất, sinh phẩm và vật tư sử dụng cho các hệ thống xét nghiệm đang được VIETMED phân phối.", related: [{ title: "Máy xét nghiệm", path: "/collections/may-xet-nghiem" }] }} />; }
